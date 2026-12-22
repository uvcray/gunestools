"use client";

import { useState } from "react";
import styles from "./analysis-workflow.module.css";
import { Download, FileUp, Sparkles } from "lucide-react";
import { exportAnalysisRows } from "@/tools/analysis/logic";
import { downloadText } from "@/lib/browser-files";

type ParsedData = { headers: string[]; rows: string[][] };
type Field = { key: string; label: string; required?: boolean };

const sampleCsv = "channel,sessions,orders\nOrganic,1200,84\nPaid Search,860,51\nEmail,420,39";

type WorkerResponse =
  | { id: number; ok: true; headers: string[]; rows: string[][] }
  | { id: number; ok: false; error: "invalid-csv" };

function parseInWorker(source: string): Promise<ParsedData> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("../workers/analysis-csv.worker.ts", import.meta.url), {
      type: "module",
    });
    worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      worker.terminate();
      if (event.data.id !== 1 || !event.data.ok) {
        reject(new Error("invalid-csv"));
        return;
      }
      resolve({ headers: event.data.headers, rows: event.data.rows });
    };
    worker.onerror = () => {
      worker.terminate();
      reject(new Error("invalid-csv"));
    };
    worker.postMessage({ id: 1, source });
  });
}

export function AnalysisWorkflow({ locale, fields }: { locale: "tr" | "en"; fields?: Field[] }) {
  const tr = locale === "tr";
  const fieldDefinitions =
    fields ??
    (tr
      ? [
          { key: "segment", label: "Segment", required: true },
          { key: "sessions", label: "Oturum", required: true },
          { key: "orders", label: "Sipariş", required: true },
        ]
      : [
          { key: "segment", label: "Segment", required: true },
          { key: "sessions", label: "Sessions", required: true },
          { key: "orders", label: "Orders", required: true },
        ]);
  const [data, setData] = useState<ParsedData | null>(null);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sourceName, setSourceName] = useState("");

  const labels = tr
    ? {
        sample: "Örnek veriyi yükle",
        file: "CSV dosyası seç",
        source: "Veri kaynağı",
        mapping: "Sütun eşleme",
        result: "Sonuç önizlemesi",
        rows: "satır",
        advice: "Ne yapmalı?",
        adviceText:
          "Dışa aktarmadan önce her alanın doğru sütunla eşleştiğini ve sayısal sütunlarda eksik ya da geçersiz değer bulunmadığını kontrol et.",
        export: "Eşlenen veriyi CSV olarak indir",
        local: "Veriler tarayıcında işlenir. Dosyalar sunucuya gönderilmez.",
        invalid: "CSV okunamadı. Başlık satırını, biçimi ve dosya boyutunu kontrol et.",
        choose: "Sütun seç",
      }
    : {
        sample: "Load sample data",
        file: "Choose a CSV file",
        source: "Data source",
        mapping: "Map columns",
        result: "Result preview",
        rows: "rows",
        advice: "What should you do?",
        adviceText:
          "Before exporting, verify that each field maps to the correct column and that numeric columns contain no missing or invalid values.",
        export: "Export mapped data as CSV",
        local: "Data is processed in your browser. Files are not sent to a server.",
        invalid: "Could not read this CSV. Check the header row, format and file size.",
        choose: "Choose a column",
      };

  const loadSource = async (source: string, name: string) => {
    setBusy(true);
    setError("");
    try {
      const parsed = await parseInWorker(source);
      setData(parsed);
      setSourceName(name);
      setMapping(
        Object.fromEntries(
          fieldDefinitions.map((field) => {
            const aliases: Record<string, string[]> = {
              segment: ["segment", "channel", "device", "destination"],
              sessions: ["sessions", "visits", "traffic"],
              orders: ["orders", "conversions"],
            };
            const match = parsed.headers.find((header) =>
              (aliases[field.key] ?? [field.key]).includes(header.trim().toLowerCase()),
            );
            return [field.key, match ?? ""];
          }),
        ),
      );
    } catch {
      setData(null);
      setMapping({});
      setError(labels.invalid);
    } finally {
      setBusy(false);
    }
  };

  const activeFields = fieldDefinitions.filter((field) => mapping[field.key]);
  const mapped = activeFields.length;
  const complete =
    fieldDefinitions.filter((field) => field.required).every((field) => mapping[field.key]) &&
    mapped > 0;
  const mappedRows =
    data && complete
      ? data.rows
          .slice(0, 8)
          .map((row) =>
            activeFields.map((field) => row[data.headers.indexOf(mapping[field.key])] ?? ""),
          )
      : [];

  const exportData = () => {
    if (!data || !complete) return;
    const csv = exportAnalysisRows(data.headers, data.rows, mapping);
    downloadText("\uFEFF" + csv, "analysis-data.csv", "text/csv;charset=utf-8", 15000);
  };

  return (
    <section
      className={styles.workflow}
      aria-label={tr ? "Analiz veri akışı" : "Analysis data workflow"}
    >
      <div className="workspace-heading">
        <span className="workspace-label">{labels.source}</span>
        <span className="tool-hint">
          {sourceName || (tr ? "Henüz veri seçilmedi" : "No data selected")}
        </span>
      </div>
      <div className="gen-actions">
        <button
          type="button"
          className="primary-button"
          disabled={busy}
          onClick={() => void loadSource(sampleCsv, "sample-data.csv")}
        >
          <Sparkles size={15} /> {labels.sample}
        </button>
        <label className="secondary-button">
          <FileUp size={15} /> {labels.file}
          <input
            type="file"
            accept=".csv,text/csv"
            disabled={busy}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) {
                if (file.size > 5 * 1024 * 1024) {
                  setError(labels.invalid);
                } else {
                  void file
                    .text()
                    .then((source) => loadSource(source, file.name))
                    .catch(() => setError(labels.invalid));
                }
              }
              event.currentTarget.value = "";
            }}
          />
        </label>
      </div>
      {data ? (
        <>
          <div className="workspace-heading">
            <span className="workspace-label">{labels.mapping}</span>
            <span className="tool-hint">
              {mapped}/{fieldDefinitions.length}
            </span>
          </div>
          <div className={styles.fieldGrid}>
            {fieldDefinitions.map((field) => (
              <label className="calc-field" key={field.key}>
                <span>
                  {field.label}
                  {field.required ? " *" : ""}
                </span>
                <select
                  value={mapping[field.key] ?? ""}
                  onChange={(event) =>
                    setMapping((current) => ({ ...current, [field.key]: event.target.value }))
                  }
                >
                  <option value="">{labels.choose}</option>
                  {data.headers.map((header) => (
                    <option key={header} value={header}>
                      {header}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <div className="workspace-heading">
            <span className="workspace-label">{labels.result}</span>
            <span className="tool-hint">
              {data.rows.length} {labels.rows}
            </span>
          </div>
          {complete ? (
            <div className={styles.tableWrap}>
              <table className={styles.previewTable}>
                <thead>
                  <tr>
                    {activeFields.map((field) => (
                      <th key={field.key}>{field.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {mappedRows.map((row, index) => (
                    <tr key={index}>
                      {row.map((value, cell) => (
                        <td key={cell}>{value || "—"}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="tool-hint">
              {tr
                ? "Devam etmek için gerekli sütunları eşleştir."
                : "Map the required columns to continue."}
            </p>
          )}
          <div className={styles.advice}>
            <strong>{labels.advice}</strong>
            <p>{labels.adviceText}</p>
          </div>
          <button
            type="button"
            className="primary-button"
            disabled={!complete}
            onClick={exportData}
          >
            <Download size={15} /> {labels.export}
          </button>
        </>
      ) : null}
      {error ? (
        <p className="gen-error" role="alert">
          {error}
        </p>
      ) : null}
      {busy ? (
        <p className="tool-hint" role="status">
          {tr ? "CSV işleniyor…" : "Processing CSV…"}
        </p>
      ) : null}
      <p className="calc-local-note">{labels.local}</p>
    </section>
  );
}
