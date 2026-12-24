"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { encodeCsv } from "@/lib/csv";
import { AnalysisDataImport } from "@/components/analysis-data-import";
import {
  AlertBanner,
  ExportButton,
  KpiCard,
  KpiGrid,
  MethodologyNote,
  SectionCard,
  StatusBadge,
} from "@/components/ui";
import {
  analyzeSearchGaps,
  parseSearchGapRows,
  type SearchGapClass,
  type SearchGapFinding,
} from "./logic.ts";

const badgeTone: Record<SearchGapClass, "danger" | "warning" | "medium" | "neutral"> = {
  "index-gap": "danger",
  "possible-typo": "warning",
  "synonym-gap": "medium",
  "not-in-catalog": "neutral",
  "no-click": "warning",
};

export function SearchGapAnalyzerWorkspace({ locale }: { locale: "en" | "tr" }) {
  const t = useTranslations("SearchGapAnalyzer");
  const [rows, setRows] = useState(
    "kirmizi elbise | 24 | 0 | 0\nspor ayakabi | 18 | 0 | 0\nmasa lambası | 12 | 7 | 0",
  );
  const [catalog, setCatalog] = useState("Kırmızı elbise\nSpor ayakkabı\nMasa lambası");
  const [findings, setFindings] = useState<SearchGapFinding[] | null>(null);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState<string[]>([]);

  const classLabels: Record<SearchGapClass, string> = {
    "possible-typo": t("typo"),
    "synonym-gap": t("synonym"),
    "not-in-catalog": t("missing"),
    "index-gap": t("indexGap"),
    "no-click": t("noClick"),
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
      setError(t("invalid"));
    }
  }

  function importRows(headers: string[], data: string[][]) {
    const normalize = (value: string) =>
      value
        .trim()
        .toLowerCase()
        .replace(/[\s-]+/g, "_");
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
      setError(t("headerError"));
      return;
    }
    const sanitizeTerm = (value: string) =>
      value
        .replace(/[\r\n\t]+/g, " ")
        .replace(/\|/g, " ")
        .trim();
    const imported = data
      .filter((row) => row.some((value) => value.trim()))
      .map((row) =>
        [
          sanitizeTerm(row[indexes.term] ?? ""),
          (row[indexes.searches] ?? "").trim(),
          (row[indexes.results] ?? "").trim(),
          (row[indexes.clicks] ?? "").trim(),
        ].join(" | "),
      )
      .join("\n");
    setRows(imported);
    setFindings(null);
    setConfirmed([]);
    setError("");
  }

  const confirmedCsv = useMemo(() => {
    if (!findings || !confirmed.length) return "";
    const selected = findings.filter((finding, index) =>
      confirmed.includes(`${finding.term}::${index}`),
    );
    if (!selected.length) return "";
    return encodeCsv(
      [
        ["term", "suggested_match", "classification", "searches", "results", "clicks"],
        ...selected.map((finding) => [
          finding.term,
          finding.suggestedMatch ?? "",
          finding.classification ?? "",
          String(finding.searches),
          String(finding.results),
          String(finding.clicks),
        ]),
      ],
      ",",
    );
  }, [confirmed, findings]);

  const summary = useMemo(() => {
    if (!findings) return null;
    return {
      total: findings.length,
      zeroResults: findings.filter((item) => item.results === 0).length,
      noClicks: findings.filter((item) => item.classification === "no-click").length,
      typos: findings.filter((item) => item.classification === "possible-typo").length,
      indexGaps: findings.filter((item) => item.classification === "index-gap").length,
      confirmed: confirmed.length,
    };
  }, [confirmed.length, findings]);

  return (
    <div className="gen-workspace ui-cockpit">
      <SectionCard
        title={t("input")}
        subtitle={t("hint")}
        actions={<AnalysisDataImport locale={locale} onLoad={importRows} />}
      >
        <div style={{ display: "grid", gap: 14 }}>
          <label className="calc-field">
            <span>{t("input")}</span>
            <textarea rows={6} value={rows} onChange={(event) => setRows(event.target.value)} />
          </label>
          <label className="calc-field">
            <span>{t("catalog")}</span>
            <textarea
              rows={5}
              value={catalog}
              onChange={(event) => setCatalog(event.target.value)}
            />
          </label>
          <div className="ui-toolbar">
            <button type="button" className="primary-button" onClick={run}>
              {t("analyze")}
            </button>
          </div>
          {error ? (
            <AlertBanner tone="danger" role="alert">
              {error}
            </AlertBanner>
          ) : null}
        </div>
      </SectionCard>

      {findings && summary ? (
        <SectionCard
          title={t("result")}
          ariaLive="polite"
          actions={
            <ExportButton
              label={t("exportConfirmed")}
              filename="search-gap-confirmed-matches.csv"
              content={confirmedCsv}
              mimeType="text/csv;charset=utf-8"
              disabled={!confirmedCsv}
            />
          }
        >
          <KpiGrid>
            <KpiCard label={t("totalTerms")} value={String(summary.total)} />
            <KpiCard
              label={t("zeroResults")}
              value={String(summary.zeroResults)}
              tone={summary.zeroResults > 0 ? "warning" : "positive"}
            />
            <KpiCard
              label={t("indexGaps")}
              value={String(summary.indexGaps)}
              tone={summary.indexGaps > 0 ? "negative" : "neutral"}
            />
            <KpiCard label={t("typos")} value={String(summary.typos)} />
            <KpiCard label={t("noClicks")} value={String(summary.noClicks)} />
            <KpiCard
              label={t("confirmedCount")}
              value={String(summary.confirmed)}
              tone={summary.confirmed > 0 ? "positive" : "neutral"}
            />
          </KpiGrid>

          <div className="ui-finding-grid" style={{ marginTop: 16 }}>
            {findings.map((finding, index) => {
              const confirmKey = `${finding.term}::${index}`;
              const isConfirmed = confirmed.includes(confirmKey);
              return (
                <article className="ui-finding-card" key={confirmKey}>
                  <div className="ui-finding-head">
                    <strong>{finding.term}</strong>
                    <StatusBadge
                      tone={finding.classification ? badgeTone[finding.classification] : "neutral"}
                    >
                      {finding.classification ? classLabels[finding.classification] : t("none")}
                    </StatusBadge>
                  </div>
                  {finding.suggestedMatch ? (
                    <div style={{ display: "grid", gap: 8 }}>
                      <p>
                        {t("suggestion")}: <strong>{finding.suggestedMatch}</strong>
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
                        {isConfirmed ? t("confirmed") : t("confirm")}
                      </button>
                    </div>
                  ) : null}
                  <small className="ui-finding-meta">
                    {t("metrics", {
                      searches: finding.searches,
                      results: finding.results,
                      clicks: finding.clicks,
                    })}
                  </small>
                </article>
              );
            })}
          </div>
        </SectionCard>
      ) : null}

      <MethodologyNote localText={t("local")} />
    </div>
  );
}
