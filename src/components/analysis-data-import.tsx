"use client";

import { useState } from "react";
import JSZip from "jszip";
import { FileUp } from "lucide-react";
import { parseCsv } from "@/lib/csv";

type Props = {
  locale: "en" | "tr";
  onLoad: (headers: string[], rows: string[][], fileName: string) => void;
};

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_XML_CHARACTERS = 10 * 1024 * 1024;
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

async function parseXlsx(file: File) {
  const archive = await JSZip.loadAsync(file);
  const sheetFile = archive.file("xl/worksheets/sheet1.xml");
  if (!sheetFile) throw new Error("missing-sheet");

  const sheetXml = await sheetFile.async("string");
  if (sheetXml.length > MAX_XML_CHARACTERS) throw new Error("sheet-too-large");
  const parser = new DOMParser();
  const sheetDocument = parser.parseFromString(sheetXml, "application/xml");
  if (sheetDocument.querySelector("parsererror"))
    throw new Error("invalid-sheet");

  const sharedFile = archive.file("xl/sharedStrings.xml");
  const sharedStrings: string[] = [];
  if (sharedFile) {
    const sharedXml = await sharedFile.async("string");
    if (sharedXml.length > MAX_XML_CHARACTERS)
      throw new Error("strings-too-large");
    const sharedDocument = parser.parseFromString(sharedXml, "application/xml");
    if (sharedDocument.querySelector("parsererror"))
      throw new Error("invalid-strings");

    for (const item of Array.from(sharedDocument.getElementsByTagName("si"))) {
      const text = Array.from(item.getElementsByTagName("t"))
        .map((node) => node.textContent ?? "")
        .join("");
      sharedStrings.push(text);
    }
  }

  const rows = Array.from(sheetDocument.getElementsByTagName("row"));
  if (rows.length > 100_001) throw new Error("too-many-rows");

  return rows.map((row) => {
    const values: string[] = [];
    for (const cell of Array.from(row.getElementsByTagName("c"))) {
      const index = columnIndex(cell.getAttribute("r") ?? "");
      if (index < 0 || index >= 1_000) throw new Error("too-many-columns");

      const type = cell.getAttribute("t");
      const value = cell.getElementsByTagName("v")[0]?.textContent ?? "";
      const inline = Array.from(cell.getElementsByTagName("t"))
        .map((node) => node.textContent ?? "")
        .join("");

      if (type === "s") {
        values[index] = sharedStrings[Number(value)] ?? "";
      } else if (type === "inlineStr") {
        values[index] = inline;
      } else {
        values[index] = value;
      }
    }

    return Array.from(
      { length: values.length },
      (_, index) => values[index] ?? "",
    );
  });
}

export function AnalysisDataImport({ locale, onLoad }: Props) {
  const tr = locale === "tr";
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const tooLargeMessage = tr
    ? "Dosya 5 MB sınırını aşıyor."
    : "The file exceeds the 5 MB limit.";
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
      const parsed = isExcel
        ? await parseXlsx(file)
        : parseCsv(await file.text());
      if (parsed.length < 2) throw new Error("empty-data");

      const headers = parsed[0].map((value) => value.trim());
      const hasInvalidHeaders =
        headers.some((value) => !value) ||
        new Set(headers).size !== headers.length;
      if (hasInvalidHeaders) throw new Error("invalid-headers");

      onLoad(headers, parsed.slice(1), file.name);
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
