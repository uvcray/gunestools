const MAX_CSV_CHARACTERS = 5 * 1024 * 1024;
const MAX_CSV_ROWS = 100_000;
const MAX_CSV_COLUMNS = 1_000;

function detectDelimiter(text: string) {
  const counts = { ",": 0, ";": 0, "\t": 0 };
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"' && quoted && text[i + 1] === '"') {
      i++;
      continue;
    }
    if (ch === '"') {
      quoted = !quoted;
      continue;
    }
    if (!quoted && (ch === "\n" || ch === "\r")) break;
    if (!quoted && (ch === "," || ch === ";" || ch === "\t")) counts[ch]++;
  }
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || ",";
}

export function parseCsv(text: string) {
  if (text.length > MAX_CSV_CHARACTERS) throw new Error("CSV input is too large");
  const source = text.replace(/^\uFEFF/, "");
  const delimiter = detectDelimiter(source);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  let closedQuote = false;
  const pushCell = () => {
    row.push(cell);
    cell = "";
    closedQuote = false;
    if (row.length > MAX_CSV_COLUMNS) throw new Error("CSV has too many columns");
  };
  const pushRow = () => {
    pushCell();
    if (row.some((value) => value !== "")) rows.push(row);
    row = [];
    if (rows.length > MAX_CSV_ROWS) throw new Error("CSV has too many rows");
  };
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (quoted) {
      if (ch === '"' && source[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        quoted = false;
        closedQuote = true;
      } else cell += ch;
      continue;
    }
    if (closedQuote) {
      if (ch === delimiter) pushCell();
      else if (ch === "\n") pushRow();
      else if (ch !== "\r") throw new Error("Unexpected character after a quoted CSV field");
      continue;
    }
    if (ch === '"') {
      if (cell !== "") throw new Error("Unexpected quote in an unquoted CSV field");
      quoted = true;
    } else if (ch === delimiter) pushCell();
    else if (ch === "\n") pushRow();
    else if (ch !== "\r") cell += ch;
  }
  if (quoted) throw new Error("Unclosed quoted field");
  pushRow();
  return rows;
}

function safeSpreadsheetValue(value: string) {
  return /^[\u0000-\u0020\uFEFF]*[=+\-@]/.test(value) ? "'" + value : value;
}

export function encodeCsv(rows: string[][], delimiter: string) {
  return rows
    .map((row) =>
      row
        .map((raw) => {
          const value = safeSpreadsheetValue(raw);
          return value.includes('"') || value.includes(delimiter) || /[\r\n]/.test(value)
            ? '"' + value.replace(/"/g, '""') + '"'
            : value;
        })
        .join(delimiter),
    )
    .join("\r\n");
}

export function csvToJson(text: string) {
  const rows = parseCsv(text);
  if (rows.length < 2) throw new Error("CSV must include a header and at least one data row");
  const headers = rows[0].map((header, index) => header.trim() || "column_" + (index + 1));
  if (new Set(headers).size !== headers.length)
    throw new Error("Duplicate CSV headers are not supported");
  return rows
    .slice(1)
    .map((row) => Object.fromEntries(headers.map((header, index) => [header, row[index] ?? ""])));
}

export function jsonToCsv(input: string, delimiter: string) {
  if (input.length > MAX_CSV_CHARACTERS) throw new Error("JSON input is too large");
  const parsed: unknown = JSON.parse(input);
  if (
    !Array.isArray(parsed) ||
    parsed.length > MAX_CSV_ROWS ||
    parsed.some((item) => !item || typeof item !== "object" || Array.isArray(item))
  )
    throw new Error("Expected an array of objects within the supported row limit");
  const records = parsed as Record<string, unknown>[];
  const headers = Array.from(new Set(records.flatMap((item) => Object.keys(item))));
  if (!headers.length) throw new Error("No columns to export");
  if (headers.length > MAX_CSV_COLUMNS) throw new Error("JSON has too many columns");
  const rows = [
    headers,
    ...records.map((item) =>
      headers.map((header) => {
        const value = item[header];
        return value == null
          ? ""
          : typeof value === "object"
            ? JSON.stringify(value)
            : String(value);
      }),
    ),
  ];
  return encodeCsv(rows, delimiter);
}
