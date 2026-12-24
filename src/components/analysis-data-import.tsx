"use client";

import { useState } from "react";
import JSZip, { type JSZipObject } from "jszip";
import { FileUp } from "lucide-react";
import { parseCsv } from "@/lib/csv";

type Props = {
  locale: "en" | "tr";
  onLoad: (headers: string[], rows: string[][], fileName: string) => void;
};

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_XML_BYTES = 10 * 1024 * 1024;
const MAX_ROWS = 100_001;
const MAX_COLUMNS = 1_000;
const ACCEPTED_TYPES = [
  ".csv",
  ".tsv",
  ".xlsx",
  "text/csv",
  "text/tab-separated-values",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
].join(",");

function columnIndex(reference: string) {
  const letters = reference.match(/^[A-Z]+/i)?.[0]?.toUpperCase() ?? "";
  let index = 0;
  for (const letter of letters) {
    index = index * 26 + letter.charCodeAt(0) - 64;
  }
  return index - 1;
}

type ZipStream = {
  on: (event: "data", handler: (chunk: Uint8Array) => void) => ZipStream;
} & {
  on: (event: "error", handler: (err: unknown) => void) => ZipStream;
} & {
  on: (event: "end", handler: () => void) => ZipStream;
} & {
  pause: () => void;
  resume: () => void;
};

type JSZipInternalObject = JSZipObject & {
  _data?: { uncompressedSize?: number };
  internalStream?: (type: "uint8array") => ZipStream;
};

async function readZipEntryText(entry: JSZipObject, maxBytes: number): Promise<string> {
  const internal = entry as JSZipInternalObject;
  const declaredSize = internal._data?.uncompressedSize;
  if (typeof declaredSize === "number" && declaredSize > maxBytes) {
    throw new Error("entry-too-large");
  }
  if (!internal.internalStream) {
    const bytes = await entry.async("uint8array");
    if (bytes.byteLength > maxBytes) throw new Error("entry-too-large");
    return new TextDecoder("utf-8").decode(bytes);
  }
  const stream = internal.internalStream("uint8array");
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  await new Promise<void>((resolve, reject) => {
    stream
      .on("data", (chunk: Uint8Array) => {
        totalBytes += chunk.byteLength;
        if (totalBytes > maxBytes) {
          stream.pause();
          reject(new Error("entry-too-large"));
          return;
        }
        chunks.push(chunk);
      })
      .on("error", reject)
      .on("end", () => resolve())
      .resume();
  });

  const merged = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8").decode(merged);
}

function resolveFirstSheetPath(
  archive: JSZip,
  workbookXml: string,
  relsXml: string,
): string | null {
  const parser = new DOMParser();
  const workbookDoc = parser.parseFromString(workbookXml, "application/xml");
  const relsDoc = parser.parseFromString(relsXml, "application/xml");
  if (workbookDoc.querySelector("parsererror") || relsDoc.querySelector("parsererror")) {
    return null;
  }

  const firstSheet = workbookDoc.getElementsByTagName("sheet")[0];
  const relId =
    firstSheet?.getAttribute("r:id") ??
    firstSheet?.getAttributeNS(
      "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
      "id",
    );
  if (!relId) return null;

  for (const rel of Array.from(relsDoc.getElementsByTagName("Relationship"))) {
    if (rel.getAttribute("Id") !== relId) continue;
    const rawTarget = (rel.getAttribute("Target") ?? "").replace(/^\/+/, "");
    if (!rawTarget || rawTarget.includes("..")) return null;
    const normalized = rawTarget.startsWith("xl/") ? rawTarget : `xl/${rawTarget}`;
    if (archive.file(normalized)) return normalized;
  }
  return null;
}

async function parseXlsx(file: File) {
  const archive = await JSZip.loadAsync(file);
  const parser = new DOMParser();

  let sheetPath = "xl/worksheets/sheet1.xml";
  const workbookFile = archive.file("xl/workbook.xml");
  const relsFile = archive.file("xl/_rels/workbook.xml.rels");
  if (workbookFile && relsFile) {
    const [workbookXml, relsXml] = await Promise.all([
      readZipEntryText(workbookFile, 1024 * 1024),
      readZipEntryText(relsFile, 1024 * 1024),
    ]);
    const resolved = resolveFirstSheetPath(archive, workbookXml, relsXml);
    if (resolved) sheetPath = resolved;
  }

  const sheetFile = archive.file(sheetPath);
  if (!sheetFile) throw new Error("missing-sheet");

  const sheetXml = await readZipEntryText(sheetFile, MAX_XML_BYTES);
  const sheetDocument = parser.parseFromString(sheetXml, "application/xml");
  if (sheetDocument.querySelector("parsererror")) throw new Error("invalid-sheet");

  const sharedFile = archive.file("xl/sharedStrings.xml");
  const sharedStrings: string[] = [];
  if (sharedFile) {
    const sharedXml = await readZipEntryText(sharedFile, MAX_XML_BYTES);
    const sharedDocument = parser.parseFromString(sharedXml, "application/xml");
    if (sharedDocument.querySelector("parsererror")) throw new Error("invalid-strings");

    for (const item of Array.from(sharedDocument.getElementsByTagName("si"))) {
      const text = Array.from(item.getElementsByTagName("t"))
        .map((node) => node.textContent ?? "")
        .join("");
      sharedStrings.push(text);
    }
  }

  const rows = Array.from(sheetDocument.getElementsByTagName("row"));
  if (rows.length > MAX_ROWS) throw new Error("too-many-rows");

  return rows.map((row) => {
    const values: string[] = [];
    let fallbackIndex = 0;
    for (const cell of Array.from(row.getElementsByTagName("c"))) {
      const ref = cell.getAttribute("r");
      const index = ref ? columnIndex(ref) : fallbackIndex;
      if (index < 0 || index >= MAX_COLUMNS) throw new Error("too-many-columns");
      fallbackIndex = index + 1;

      const type = cell.getAttribute("t");
      const value = cell.getElementsByTagName("v")[0]?.textContent ?? "";
      const inline = Array.from(cell.getElementsByTagName("t"))
        .map((node) => node.textContent ?? "")
        .join("");

      if (type === "s") {
        values[index] = sharedStrings[Number(value)] ?? "";
      } else if (type === "inlineStr") {
        values[index] = inline;
      } else if (type === "b") {
        values[index] = value === "1" ? "true" : "false";
      } else {
        values[index] = value;
      }
    }

    return Array.from({ length: values.length }, (_, index) => values[index] ?? "");
  });
}

function trimTrailingEmptyColumns(parsed: string[][]) {
  const headers = [...parsed[0].map((value) => value.trim())];
  while (headers.length > 0 && !headers[headers.length - 1]) {
    const colIndex = headers.length - 1;
    const hasData = parsed.slice(1).some((row) => (row[colIndex] ?? "").trim() !== "");
    if (hasData) break;
    headers.pop();
  }
  return {
    headers,
    rows: parsed.slice(1).map((row) => row.slice(0, headers.length)),
  };
}

export function AnalysisDataImport({ locale, onLoad }: Props) {
  const tr = locale === "tr";
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const tooLargeMessage = tr ? "Dosya 5 MB sınırını aşıyor." : "The file exceeds the 5 MB limit.";
  const invalidFileMessage = tr
    ? "CSV, TSV veya XLSX biçiminde bir dosya seç."
    : "Choose a CSV, TSV or XLSX file.";
  const readErrorMessage = tr
    ? "Dosya okunamadı. İlk sayfanın başlıklarını ve tablo biçimini kontrol et."
    : "Could not read the file. Check the first sheet's headers and table format.";
  const fileLabel = busy
    ? tr
      ? "Dosya okunuyor…"
      : "Reading file…"
    : tr
      ? "CSV / XLSX dosyası içe aktar"
      : "Import CSV / XLSX";

  const load = async (file?: File) => {
    if (!file) return;
    setError("");

    if (file.size > MAX_FILE_BYTES) {
      setError(tooLargeMessage);
      return;
    }

    const isExcel = /\.xlsx$/i.test(file.name);
    const isTextFile =
      /\.(csv|tsv)$/i.test(file.name) ||
      ["text/csv", "text/tab-separated-values"].includes(file.type);

    if (!isExcel && !isTextFile) {
      setError(invalidFileMessage);
      return;
    }

    setBusy(true);
    try {
      const parsed = isExcel ? await parseXlsx(file) : parseCsv(await file.text());
      if (parsed.length < 2) throw new Error("empty-data");

      const { headers, rows } = trimTrailingEmptyColumns(parsed);
      const hasInvalidHeaders =
        headers.length === 0 ||
        headers.some((value) => !value) ||
        new Set(headers).size !== headers.length;
      if (hasInvalidHeaders) throw new Error("invalid-headers");

      onLoad(headers, rows, file.name);
    } catch {
      setError(readErrorMessage);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="analysis-data-import">
      <label className="secondary-button">
        <FileUp size={15} />
        {fileLabel}
        <input
          type="file"
          accept={ACCEPTED_TYPES}
          disabled={busy}
          onChange={(event) => {
            void load(event.target.files?.[0]);
            event.currentTarget.value = "";
          }}
        />
      </label>
      {error ? (
        <p className="gen-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
