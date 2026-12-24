export type MergeDataset = {
  headers: string[];
  rows: string[][];
};

export type MergeOptions = {
  primaryKeyColumn: string;
  secondaryKeyColumn: string;
  thresholdPct: number;
  notePrefix?: string;
  matchedNamesHeader?: string;
  matchPercentHeader?: string;
  unmatchedLabel?: string;
  onProgress?: (current: number, total: number) => void | Promise<void>;
};

export type MergeSummary = {
  totalPrimaryRows: number;
  matchedCount: number;
  unmatchedCount: number;
  thresholdPct: number;
};

export type MergeResult = {
  headers: string[];
  rows: string[][];
  summary: MergeSummary;
};

const PREFERRED_KEY_HEADERS = [
  "ürün adı",
  "urun adi",
  "ürün",
  "urun",
  "product name",
  "product",
  "item name",
  "ad",
  "name",
];

/**
 * Turkish-aware normalization: lowercases using tr-TR locale, collapses whitespace, and trims.
 */
export function normalizeText(value: unknown): string {
  return String(value ?? "")
    .toLocaleLowerCase("tr-TR")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Two-row buffer Levenshtein distance.
 */
export function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  let prev = new Array<number>(n + 1);
  let curr = new Array<number>(n + 1);
  for (let j = 0; j <= n; j += 1) prev[j] = j;

  for (let i = 1; i <= m; i += 1) {
    curr[0] = i;
    const codeA = a.charCodeAt(i - 1);
    for (let j = 1; j <= n; j += 1) {
      const cost = codeA === b.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }
  return prev[n];
}

/**
 * Percentage similarity between two already-normalized strings (0–100).
 */
export function similarityPercent(normA: string, normB: string): number {
  if (!normA && !normB) return 100;
  if (!normA || !normB) return 0;
  const maxLen = Math.max(normA.length, normB.length);
  const dist = levenshtein(normA, normB);
  return (1 - dist / maxLen) * 100;
}

export function clampThreshold(value: number): number {
  if (!Number.isFinite(value)) return 90;
  return Math.min(100, Math.max(50, Math.round(value)));
}

/**
 * Picks a sensible default key column, preferring "Ürün Adı" / "Product Name",
 * then any column shared with the peer file, then the first column.
 */
export function detectKeyColumn(headers: string[], peerHeaders: string[] = []): string {
  if (headers.length === 0) return "";
  const normalizedHeaders = headers.map((header) => normalizeText(header));

  for (const preferred of PREFERRED_KEY_HEADERS) {
    const index = normalizedHeaders.indexOf(preferred);
    if (index >= 0) return headers[index];
  }

  if (peerHeaders.length > 0) {
    const peerSet = new Set(peerHeaders.map((header) => normalizeText(header)));
    const sharedIndex = normalizedHeaders.findIndex((header) => peerSet.has(header));
    if (sharedIndex >= 0) return headers[sharedIndex];
  }

  return headers[0];
}

function getCell(row: string[], index: number): string {
  return index >= 0 && index < row.length ? String(row[index] ?? "") : "";
}

/**
 * Fuzzy-matches each row in `primary` against `secondary` using the selected key columns
 * and combines all matching secondary rows into single cells separated by " | ".
 */
export async function mergeDatasets(
  primary: MergeDataset,
  secondary: MergeDataset,
  options: MergeOptions,
): Promise<MergeResult> {
  if (!primary.rows.length) {
    throw new Error("primary-empty");
  }
  if (!secondary.rows.length) {
    throw new Error("secondary-empty");
  }

  const primaryKeyIndex = primary.headers.indexOf(options.primaryKeyColumn);
  if (primaryKeyIndex < 0) {
    throw new Error("missing-primary-key");
  }
  const secondaryKeyIndex = secondary.headers.indexOf(options.secondaryKeyColumn);
  if (secondaryKeyIndex < 0) {
    throw new Error("missing-secondary-key");
  }

  const thresholdPct = clampThreshold(options.thresholdPct);
  const notePrefix = options.notePrefix ?? "NOT_";
  const matchedNamesHeader = options.matchedNamesHeader ?? "EŞLEŞEN_ÜRÜN_ADLARI";
  const matchPercentHeader = options.matchPercentHeader ?? "EŞLEŞME_YÜZDESİ";
  const unmatchedLabel = options.unmatchedLabel ?? "YOK";

  const secondaryNoteIndices: Array<{ header: string; index: number }> = [];
  secondary.headers.forEach((header, index) => {
    if (index !== secondaryKeyIndex) {
      secondaryNoteIndices.push({ header, index });
    }
  });

  const secondaryNorms = secondary.rows.map((row) =>
    normalizeText(getCell(row, secondaryKeyIndex)),
  );

  const outputHeaders = [
    ...primary.headers,
    ...secondaryNoteIndices.map((item) => `${notePrefix}${item.header}`),
    matchedNamesHeader,
    matchPercentHeader,
  ];

  const outputRows: string[][] = [];
  let matchedCount = 0;
  let unmatchedCount = 0;

  for (let i = 0; i < primary.rows.length; i += 1) {
    const pRow = primary.rows[i];
    const pNorm = normalizeText(getCell(pRow, primaryKeyIndex));
    const maxAllowedDist = Math.ceil(pNorm.length * (1 - thresholdPct / 100)) + 1;

    const matches: Array<{ row: string[]; score: number }> = [];
    for (let j = 0; j < secondary.rows.length; j += 1) {
      const sNorm = secondaryNorms[j];
      if (!pNorm || !sNorm) continue;
      if (Math.abs(pNorm.length - sNorm.length) > maxAllowedDist + 3) continue;
      const score = similarityPercent(pNorm, sNorm);
      if (score >= thresholdPct) {
        matches.push({ row: secondary.rows[j], score });
      }
    }

    const baseCells = primary.headers.map((_, index) => getCell(pRow, index));

    if (matches.length > 0) {
      matchedCount += 1;
      const noteCells = secondaryNoteIndices.map(({ index }) =>
        matches
          .map((match) => getCell(match.row, index))
          .filter((value) => value !== "")
          .join(" | "),
      );
      const uniqueNames = [
        ...new Set(
          matches
            .map((match) => getCell(match.row, secondaryKeyIndex))
            .filter((value) => value !== ""),
        ),
      ].join(", ");
      const bestScore = Math.max(...matches.map((match) => Math.round(match.score)));
      outputRows.push([...baseCells, ...noteCells, uniqueNames, `${bestScore}%`]);
    } else {
      unmatchedCount += 1;
      const emptyNotes = secondaryNoteIndices.map(() => "");
      outputRows.push([...baseCells, ...emptyNotes, unmatchedLabel, ""]);
    }

    if (options.onProgress && i % 150 === 0) {
      await options.onProgress(i + 1, primary.rows.length);
    }
  }

  return {
    headers: outputHeaders,
    rows: outputRows,
    summary: {
      totalPrimaryRows: primary.rows.length,
      matchedCount,
      unmatchedCount,
      thresholdPct,
    },
  };
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function stripIllegalXmlChars(value: string): string {
  return value.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "");
}

/**
 * Converts a 0-based column index into an Excel column reference (A, B, ..., Z, AA, ...).
 */
export function columnLetter(index: number): string {
  let current = index;
  let result = "";
  while (current >= 0) {
    result = String.fromCharCode((current % 26) + 65) + result;
    current = Math.floor(current / 26) - 1;
  }
  return result;
}

/**
 * Builds the worksheet XML (inlineStr cells) for an Excel (.xlsx) workbook.
 */
export function buildWorksheetXml(headers: string[], rows: string[][]): string {
  const allRows = [headers, ...rows];
  const rowXml = allRows
    .map((row, rowIndex) => {
      const r = rowIndex + 1;
      const cells = row
        .map((cellValue, colIndex) => {
          const ref = `${columnLetter(colIndex)}${r}`;
          const clean = escapeXml(stripIllegalXmlChars(String(cellValue ?? "")));
          const preserveSpace = /^\s|\s$/.test(clean) ? ' xml:space="preserve"' : "";
          const styleAttr = rowIndex === 0 ? ' s="1"' : "";
          return `<c r="${ref}" t="inlineStr"${styleAttr}><is><t${preserveSpace}>${clean}</t></is></c>`;
        })
        .join("");
      return `<row r="${r}">${cells}</row>`;
    })
    .join("");

  return (
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    `<sheetData>${rowXml}</sheetData>` +
    `</worksheet>`
  );
}

/**
 * Builds the XML files required for a minimal, valid OOXML (.xlsx) archive.
 */
export function buildXlsxEntries(
  headers: string[],
  rows: string[][],
  sheetName = "Sonuç",
): Record<string, string> {
  const safeSheetName = escapeXml(stripIllegalXmlChars(sheetName).slice(0, 31) || "Sheet1");

  return {
    "[Content_Types].xml":
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
      `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
      `<Default Extension="xml" ContentType="application/xml"/>` +
      `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
      `<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>` +
      `<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>` +
      `</Types>`,
    "_rels/.rels":
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
      `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>` +
      `</Relationships>`,
    "xl/workbook.xml":
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
      `<sheets><sheet name="${safeSheetName}" sheetId="1" r:id="rId1"/></sheets>` +
      `</workbook>`,
    "xl/_rels/workbook.xml.rels":
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
      `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>` +
      `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>` +
      `</Relationships>`,
    "xl/styles.xml":
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
      `<fonts count="2">` +
      `<font><sz val="11"/><name val="Calibri"/></font>` +
      `<font><b/><sz val="11"/><name val="Calibri"/></font>` +
      `</fonts>` +
      `<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>` +
      `<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>` +
      `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
      `<cellXfs count="2">` +
      `<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>` +
      `<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>` +
      `</cellXfs>` +
      `</styleSheet>`,
    "xl/worksheets/sheet1.xml": buildWorksheetXml(headers, rows),
  };
}
