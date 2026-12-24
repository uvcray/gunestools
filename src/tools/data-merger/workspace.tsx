"use client";

import { useMemo, useState } from "react";
import JSZip from "jszip";
import { Download } from "lucide-react";
import { useTranslations } from "next-intl";
import { AnalysisDataImport } from "@/components/analysis-data-import";
import {
  AlertBanner,
  ExportButton,
  KpiCard,
  KpiGrid,
  MethodologyNote,
  SectionCard,
} from "@/components/ui";
import { downloadBlob } from "@/lib/browser-files";
import { encodeCsv } from "@/lib/csv";
import {
  buildXlsxEntries,
  clampThreshold,
  detectKeyColumn,
  mergeDatasets,
  type MergeDataset,
  type MergeResult,
} from "./logic.ts";

type LoadedDataset = MergeDataset & { fileName: string };

const PREVIEW_ROW_LIMIT = 50;
const XLSX_MIME_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

function yieldToUi() {
  return new Promise<void>((resolve) => {
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => resolve());
    } else {
      setTimeout(resolve, 0);
    }
  });
}

async function createXlsxBlob(headers: string[], rows: string[][], sheetName: string) {
  const zip = new JSZip();
  const entries = buildXlsxEntries(headers, rows, sheetName);
  for (const [path, xml] of Object.entries(entries)) {
    zip.file(path, xml);
  }
  return zip.generateAsync({ type: "blob", mimeType: XLSX_MIME_TYPE });
}

export function DataMergerWorkspace({ locale }: { locale: "en" | "tr" }) {
  const t = useTranslations("DataMerger");

  const [primaryData, setPrimaryData] = useState<LoadedDataset | null>(null);
  const [secondaryData, setSecondaryData] = useState<LoadedDataset | null>(null);
  const [primaryKey, setPrimaryKey] = useState("");
  const [secondaryKey, setSecondaryKey] = useState("");
  const [thresholdPct, setThresholdPct] = useState(90);

  const [busy, setBusy] = useState(false);
  const [exportingXlsx, setExportingXlsx] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<MergeResult | null>(null);

  function handlePrimaryLoad(headers: string[], rows: string[][], fileName: string) {
    setPrimaryData({ headers, rows, fileName });
    const detected = detectKeyColumn(headers, secondaryData?.headers ?? []);
    setPrimaryKey(detected);
    if (secondaryData && !secondaryKey) {
      setSecondaryKey(detectKeyColumn(secondaryData.headers, headers));
    }
    setResult(null);
    setError("");
    setStatusMessage("");
  }

  function handleSecondaryLoad(headers: string[], rows: string[][], fileName: string) {
    setSecondaryData({ headers, rows, fileName });
    const detected = detectKeyColumn(headers, primaryData?.headers ?? []);
    setSecondaryKey(detected);
    if (primaryData && !primaryKey) {
      setPrimaryKey(detectKeyColumn(primaryData.headers, headers));
    }
    setResult(null);
    setError("");
    setStatusMessage("");
  }

  async function runMerge() {
    if (!primaryData || !secondaryData) {
      setError(t("missingFiles"));
      return;
    }
    if (!primaryKey || !secondaryKey) {
      setError(t("missingKeyColumn"));
      return;
    }

    const safeThreshold = clampThreshold(thresholdPct);
    setThresholdPct(safeThreshold);
    setBusy(true);
    setError("");
    setResult(null);
    setStatusMessage(t("matchingProgress", { threshold: safeThreshold }));

    try {
      const merged = await mergeDatasets(primaryData, secondaryData, {
        primaryKeyColumn: primaryKey,
        secondaryKeyColumn: secondaryKey,
        thresholdPct: safeThreshold,
        notePrefix: t("notePrefix"),
        matchedNamesHeader: t("matchedNamesHeader"),
        matchPercentHeader: t("matchPercentHeader"),
        unmatchedLabel: t("unmatchedLabel"),
        onProgress: async (current, total) => {
          setStatusMessage(t("matchingStep", { current, total }));
          await yieldToUi();
        },
      });
      setResult(merged);
      setStatusMessage(t("done"));
    } catch {
      setError(t("mergeError"));
      setStatusMessage("");
    } finally {
      setBusy(false);
    }
  }

  async function handleDownloadXlsx() {
    if (!result) return;
    setExportingXlsx(true);
    setError("");
    try {
      const stamp = new Date().toISOString().slice(0, 10);
      const blob = await createXlsxBlob(result.headers, result.rows, t("sheetName"));
      downloadBlob(blob, `BV_${stamp}.xlsx`);
    } catch {
      setError(t("exportError"));
    } finally {
      setExportingXlsx(false);
    }
  }

  const csvContent = useMemo(() => {
    if (!result) return "";
    return encodeCsv([result.headers, ...result.rows], ",");
  }, [result]);

  const dateStamp = new Date().toISOString().slice(0, 10);
  const previewRows = result ? result.rows.slice(0, PREVIEW_ROW_LIMIT) : [];

  return (
    <div className="gen-workspace ui-cockpit">
      <SectionCard title={t("inputTitle")} subtitle={t("hint")}>
        <div className="field-grid">
          <div className="calc-field">
            <span>{t("primaryFileLabel")}</span>
            <AnalysisDataImport locale={locale} onLoad={handlePrimaryLoad} />
            <small>
              {primaryData
                ? t("fileLoaded", {
                    fileName: primaryData.fileName,
                    count: primaryData.rows.length,
                  })
                : t("acceptedFormats")}
            </small>
            {primaryData ? (
              <label className="calc-field" style={{ marginTop: 8 }}>
                <span>{t("primaryKeyLabel")}</span>
                <select
                  value={primaryKey}
                  onChange={(event) => {
                    setPrimaryKey(event.target.value);
                    setResult(null);
                  }}
                >
                  {primaryData.headers.map((header) => (
                    <option key={header} value={header}>
                      {header}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
          </div>

          <div className="calc-field">
            <span>{t("secondaryFileLabel")}</span>
            <AnalysisDataImport locale={locale} onLoad={handleSecondaryLoad} />
            <small>
              {secondaryData
                ? t("fileLoaded", {
                    fileName: secondaryData.fileName,
                    count: secondaryData.rows.length,
                  })
                : t("acceptedFormats")}
            </small>
            {secondaryData ? (
              <label className="calc-field" style={{ marginTop: 8 }}>
                <span>{t("secondaryKeyLabel")}</span>
                <select
                  value={secondaryKey}
                  onChange={(event) => {
                    setSecondaryKey(event.target.value);
                    setResult(null);
                  }}
                >
                  {secondaryData.headers.map((header) => (
                    <option key={header} value={header}>
                      {header}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
          </div>
        </div>

        <div className="calc-field" style={{ marginTop: 14 }}>
          <span>{t("thresholdLabel")}</span>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <input
              type="range"
              min={50}
              max={100}
              step={1}
              value={thresholdPct}
              aria-label={t("thresholdLabel")}
              style={{ flex: 1, minWidth: 160 }}
              onChange={(event) => setThresholdPct(clampThreshold(Number(event.target.value)))}
            />
            <input
              type="number"
              min={50}
              max={100}
              step={1}
              value={thresholdPct}
              aria-label={t("thresholdNumberLabel")}
              style={{ width: 84 }}
              onChange={(event) => setThresholdPct(clampThreshold(Number(event.target.value)))}
            />
            <span>%</span>
          </div>
          <small>{t("thresholdHint")}</small>
        </div>

        <div className="ui-toolbar" style={{ marginTop: 16 }}>
          <button
            type="button"
            className="primary-button"
            disabled={busy || !primaryData || !secondaryData}
            onClick={() => {
              void runMerge();
            }}
          >
            {busy ? t("merging") : t("mergeAction")}
          </button>
        </div>

        {statusMessage && !error ? (
          <div style={{ marginTop: 12 }}>
            <AlertBanner tone={result ? "success" : "info"} role="status">
              {statusMessage}
            </AlertBanner>
          </div>
        ) : null}

        {error ? (
          <div style={{ marginTop: 12 }}>
            <AlertBanner tone="danger" role="alert">
              {error}
            </AlertBanner>
          </div>
        ) : null}
      </SectionCard>

      {result ? (
        <SectionCard
          title={t("resultTitle")}
          ariaLive="polite"
          actions={
            <>
              <button
                type="button"
                className="primary-button"
                disabled={exportingXlsx}
                onClick={() => {
                  void handleDownloadXlsx();
                }}
              >
                <Download size={14} aria-hidden="true" />
                {exportingXlsx ? t("exportingXlsx") : t("downloadXlsx")}
              </button>
              <ExportButton
                label={t("downloadCsv")}
                filename={`BV_${dateStamp}.csv`}
                content={csvContent}
                mimeType="text/csv;charset=utf-8"
              />
            </>
          }
        >
          <KpiGrid>
            <KpiCard label={t("totalRows")} value={String(result.summary.totalPrimaryRows)} />
            <KpiCard
              label={t("matchedRows")}
              value={String(result.summary.matchedCount)}
              tone={result.summary.matchedCount > 0 ? "positive" : "neutral"}
            />
            <KpiCard
              label={t("unmatchedRows")}
              value={String(result.summary.unmatchedCount)}
              tone={result.summary.unmatchedCount > 0 ? "warning" : "positive"}
            />
            <KpiCard label={t("usedThreshold")} value={`%${result.summary.thresholdPct}`} />
          </KpiGrid>

          <p style={{ marginTop: 16, marginBottom: 8, fontSize: "0.9rem", opacity: 0.8 }}>
            {t("previewHint", {
              shown: previewRows.length,
              total: result.rows.length,
            })}
          </p>

          <div className="ui-table-wrap">
            <table className="ui-table">
              <thead>
                <tr>
                  {result.headers.map((header) => (
                    <th key={header}>{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {previewRows.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {row.map((cell, cellIndex) => (
                      <td key={cellIndex}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      ) : null}

      <MethodologyNote localText={t("local")} />
    </div>
  );
}
