import { encodeCsv, parseCsv } from "../csv-json-converter/logic.ts";

export type AnalysisColumnMapping = Record<string, string>;

export function parseAnalysisCsv(source: string) {
  const rows = parseCsv(source);
  if (rows.length < 2) throw new Error("CSV must include a header and at least one data row");
  const headers = rows[0].map((value) => value.trim());
  if (headers.some((value) => !value)) throw new Error("CSV headers cannot be empty");
  if (new Set(headers).size !== headers.length) throw new Error("CSV headers must be unique");
  return { headers, rows: rows.slice(1) };
}

export function mapAnalysisColumns(headers: string[], mapping: AnalysisColumnMapping) {
  const selected = Object.entries(mapping);
  if (!selected.length) throw new Error("At least one analysis column must be mapped");
  for (const [field, column] of selected) {
    if (!field.trim() || !headers.includes(column))
      throw new Error("Invalid analysis column mapping");
  }
  return Object.fromEntries(selected.map(([field, column]) => [field, headers.indexOf(column)]));
}

export function exportAnalysisRows(
  headers: string[],
  rows: string[][],
  mapping: AnalysisColumnMapping,
) {
  const indexes = mapAnalysisColumns(headers, mapping);
  const fields = Object.keys(indexes);
  return encodeCsv(
    [fields, ...rows.map((row) => fields.map((field) => row[indexes[field]] ?? ""))],
    ",",
  );
}
