"use client";

import { useState } from "react";
import { analyzeSearchGaps, parseSearchGapRows, type SearchGapFinding } from "./logic.ts";
import { AnalysisDataImport } from "@/components/analysis-data-import";

export function SearchGapAnalyzerWorkspace({ locale }: { locale: "en" | "tr" }) {
  const tr = locale === "tr";
  const [rows, setRows] = useState(
    "kirmizi elbise | 24 | 0 | 0\nspor ayakabi | 18 | 0 | 0\nmasa lambası | 12 | 7 | 0",
  );
  const [catalog, setCatalog] = useState("Kırmızı elbise\nSpor ayakkabı\nMasa lambası");
  const [findings, setFindings] = useState<SearchGapFinding[] | null>(null);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState<string[]>([]);
  const labels = tr
    ? {
        input: "Arama verileri",
        hint: "Her satır: arama terimi | arama sayısı | sonuç sayısı | tıklama. Sekmeyle ayrılmış veriyi de yapıştırabilirsin.",
        catalog: "İsteğe bağlı katalog (her satırda bir ürün)",
        analyze: "Analiz et",
        result: "Bulgular",
        typo: "Olası yazım hatası",
        synonym: "Eş anlamlı eksiği",
        missing: "Katalogda yok",
        indexGap: "Katalogda var ama sonuç yok",
        noClick: "Tıklanmayan sonuç",
        none: "Belirgin bulgu yok",
        suggestion: "Olası katalog eşleşmesi",
        confirm: "Eşleşmeyi onayla",
        confirmed: "Eşleşme onaylandı",
        local: "Veriler yalnızca bu tarayıcıda işlenir ve saklanmaz.",
        invalid: "Girdileri kontrol et. Sayı alanları sıfır veya pozitif tam sayı olmalı.",
      }
    : {
        input: "Search data",
        hint: "Each row: search term | search count | result count | clicks. Tab-separated data can also be pasted.",
        catalog: "Optional catalog (one product per line)",
        analyze: "Analyze",
        result: "Findings",
        typo: "Possible spelling issue",
        synonym: "Synonym gap",
        missing: "Not in catalog",
        indexGap: "In catalog with zero results",
        noClick: "Result with no clicks",
        none: "No clear finding",
        suggestion: "Possible catalog match",
        confirm: "Confirm match",
        confirmed: "Match confirmed",
        local: "Data is processed in this browser only and is not stored.",
        invalid: "Check the inputs. Counts must be zero or positive whole numbers.",
      };
  const names = {
    "possible-typo": labels.typo,
    "synonym-gap": labels.synonym,
    "not-in-catalog": labels.missing,
    "index-gap": labels.indexGap,
    "no-click": labels.noClick,
  };
  function run() {
    try {
      const parsed = parseSearchGapRows(rows);
      const items = catalog
        .split(/\r?\n/)
        .map((item) => item.trim())
        .filter(Boolean);
      setFindings(analyzeSearchGaps(parsed, items));
      setConfirmed([]);
      setError("");
    } catch {
      setFindings(null);
      setError(labels.invalid);
    }
  }
  function importRows(headers: string[], data: string[][]) {
    const normalize = (value: string) =>
      value
        .trim()
        .toLowerCase()
        .replace(/[\s-]+/g, "_");
    const headerError = tr
      ? "Gerekli sütunlar: search_term, searches, results, clicks."
      : "Required columns: search_term, searches, results, clicks.";
    const normalizedHeaders = headers.map(normalize);
    const column = (...names: string[]) =>
      normalizedHeaders.findIndex((header) => names.includes(header));
    const indexes = {
      term: column("search_term", "term", "query", "search"),
      searches: column("searches", "search_count", "search_volume"),
      results: column("results", "result_count"),
      clicks: column("clicks", "click_count"),
    };
    if (Object.values(indexes).some((index) => index < 0)) {
      setFindings(null);
      setError(headerError);
      return;
    }
    const sanitizeTerm = (value: string) =>
      value
        .replace(/[\r\n\t]+/g, " ")
        .replace(/\|/g, " ")
        .trim();
    const imported = data
      .filter((row) => row.some((value) => value.trim()))
      .map((row) => {
        const values = [
          sanitizeTerm(row[indexes.term] ?? ""),
          (row[indexes.searches] ?? "").trim(),
          (row[indexes.results] ?? "").trim(),
          (row[indexes.clicks] ?? "").trim(),
        ];
        return values.join(" | ");
      })
      .join("\n");
    setRows(imported);
    setFindings(null);
    setConfirmed([]);
    setError("");
  }
  return (
    <div className="gen-workspace">
      <section className="workspace-card">
        <h3>{labels.input}</h3>
        <AnalysisDataImport locale={locale} onLoad={importRows} />
        <label className="calc-field">
          <span>{labels.input}</span>
          <textarea rows={6} value={rows} onChange={(event) => setRows(event.target.value)} />
        </label>
        <p className="workspace-note">{labels.hint}</p>
        <label className="calc-field">
          <span>{labels.catalog}</span>
          <textarea rows={5} value={catalog} onChange={(event) => setCatalog(event.target.value)} />
        </label>
        <button type="button" className="primary-button" onClick={run}>
          {labels.analyze}
        </button>
        {error ? (
          <p className="gen-error" role="alert">
            {error}
          </p>
        ) : null}
      </section>
      {findings ? (
        <section className="workspace-card">
          <h3>{labels.result}</h3>
          <div className="field-grid">
            {findings.map((finding, index) => {
              const confirmKey = `${finding.term}::${index}`;
              const isConfirmed = confirmed.includes(confirmKey);
              return (
                <article key={confirmKey}>
                  <strong>{finding.term}</strong>
                  <p>{finding.classification ? names[finding.classification] : labels.none}</p>
                  {finding.suggestedMatch ? (
                    <div>
                      <p>
                        {labels.suggestion}: {finding.suggestedMatch}
                      </p>
                      <button
                        type="button"
                        className={isConfirmed ? "primary-button" : "secondary-button"}
                        aria-pressed={isConfirmed}
                        onClick={() =>
                          setConfirmed((current) =>
                            current.includes(confirmKey)
                              ? current.filter((item) => item !== confirmKey)
                              : [...current, confirmKey],
                          )
                        }
                      >
                        {isConfirmed ? labels.confirmed : labels.confirm}
                      </button>
                    </div>
                  ) : null}
                  <small>
                    {finding.searches} · {finding.results} · {finding.clicks}
                  </small>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}
      <p className="workspace-note">{labels.local}</p>
    </div>
  );
}
