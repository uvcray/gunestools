"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { encodeCsv } from "@/lib/csv";
import { AnalysisDataImport } from "@/components/analysis-data-import";
import {
  AlertBanner,
  BarBreakdown,
  ExportButton,
  KpiCard,
  KpiGrid,
  MethodologyNote,
  SectionCard,
} from "@/components/ui";
import { decomposeCvrChange, type CvrSegmentInput } from "./logic.ts";

const initialBefore: CvrSegmentInput[] = [
  { segment: "Organic", sessions: 1200, orders: 96 },
  { segment: "Paid Search", sessions: 800, orders: 48 },
];
const initialAfter: CvrSegmentInput[] = [
  { segment: "Organic", sessions: 900, orders: 81 },
  { segment: "Paid Search", sessions: 1100, orders: 55 },
];

const requiredHeaderList = [
  "segment",
  "previous_sessions",
  "previous_orders",
  "current_sessions",
  "current_orders",
].join(", ");

export function CvrDropAnalysisWorkspace({ locale }: { locale: "en" | "tr" }) {
  const t = useTranslations("CvrDropAnalysis");
  const tr = locale === "tr";
  const [before, setBefore] = useState<CvrSegmentInput[]>(initialBefore);
  const [after, setAfter] = useState<CvrSegmentInput[]>(initialAfter);
  const [dimension, setDimension] = useState("channel");
  const [ready, setReady] = useState(true);
  const [error, setError] = useState("");
  const [sourceName, setSourceName] = useState("");

  const result = useMemo(() => {
    if (!ready) return null;
    try {
      return decomposeCvrChange(before, after);
    } catch {
      return null;
    }
  }, [before, after, ready]);

  const pct = (value: number) =>
    new Intl.NumberFormat(tr ? "tr-TR" : "en-US", {
      style: "percent",
      maximumFractionDigits: 2,
    }).format(value);

  const signedPct = (value: number) => `${value > 0 ? "+" : ""}${pct(value)}`;

  const update = (
    period: "before" | "after",
    index: number,
    key: keyof CvrSegmentInput,
    value: string,
  ) => {
    const setter = period === "before" ? setBefore : setAfter;
    setter((rows) =>
      rows.map((row, rowIndex) =>
        rowIndex === index ? { ...row, [key]: key === "segment" ? value : Number(value) } : row,
      ),
    );
    setReady(false);
  };

  const add = (period: "before" | "after") => {
    (period === "before" ? setBefore : setAfter)((rows) => [
      ...rows,
      { segment: "", sessions: 0, orders: 0 },
    ]);
    setReady(false);
  };

  const remove = (period: "before" | "after", index: number) => {
    (period === "before" ? setBefore : setAfter)((rows) =>
      rows.length > 1 ? rows.filter((_, rowIndex) => rowIndex !== index) : rows,
    );
    setReady(false);
  };

  const loadSample = () => {
    setBefore(initialBefore.map((row) => ({ ...row })));
    setAfter(initialAfter.map((row) => ({ ...row })));
    setSourceName("");
    setError("");
    setReady(true);
  };

  const run = () => {
    try {
      decomposeCvrChange(before, after);
      setError("");
      setReady(true);
    } catch {
      setError(t("error"));
      setReady(false);
    }
  };

  const parseWholeCell = (raw: string | undefined) => {
    const trimmed = (raw ?? "").trim();
    if (!trimmed) throw new Error("empty-number");
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed)) throw new Error("invalid-number");
    return parsed;
  };

  const importRows = (headers: string[], rows: string[][], fileName: string) => {
    const normalize = (value: string) =>
      value
        .trim()
        .toLowerCase()
        .replace(/[\s-]+/g, "_");
    const normalizedHeaders = headers.map(normalize);
    const column = (...names: string[]) =>
      normalizedHeaders.findIndex((header) => names.includes(header));
    const indexes = {
      segment: column("segment", "channel", "device", "destination"),
      beforeSessions: column("previous_sessions", "sessions_before", "before_sessions"),
      beforeOrders: column("previous_orders", "orders_before", "before_orders"),
      afterSessions: column("current_sessions", "sessions_after", "after_sessions"),
      afterOrders: column("current_orders", "orders_after", "after_orders"),
    };
    if (Object.values(indexes).some((index) => index < 0)) {
      setError(t("headerError", { headers: requiredHeaderList }));
      return;
    }
    try {
      const parsed = rows
        .filter((row) => row.some((value) => value.trim()))
        .map((row) => {
          const segment = row[indexes.segment]?.trim() ?? "";
          if (!segment) throw new Error("invalid-row");
          return {
            before: {
              segment,
              sessions: parseWholeCell(row[indexes.beforeSessions]),
              orders: parseWholeCell(row[indexes.beforeOrders]),
            },
            after: {
              segment,
              sessions: parseWholeCell(row[indexes.afterSessions]),
              orders: parseWholeCell(row[indexes.afterOrders]),
            },
          };
        });
      const nextBefore = parsed.map((row) => row.before);
      const nextAfter = parsed.map((row) => row.after);
      decomposeCvrChange(nextBefore, nextAfter);
      setBefore(nextBefore);
      setAfter(nextAfter);
      setSourceName(fileName);
      setError("");
      setReady(true);
    } catch {
      setError(t("error"));
      setReady(false);
    }
  };

  const csvExport = useMemo(() => {
    if (!result) return "";
    return encodeCsv(
      [
        ["segment", "dimension", "previous_cvr", "current_cvr", "mix_effect", "performance_effect"],
        ...result.rows.map((row) => [
          row.segment,
          dimension,
          row.previousCvr.toFixed(6),
          row.currentCvr.toFixed(6),
          row.mixEffect.toFixed(6),
          row.performanceEffect.toFixed(6),
        ]),
      ],
      ",",
    );
  }, [dimension, result]);

  const editor = (period: "before" | "after", rows: CvrSegmentInput[]) => (
    <SectionCard title={period === "before" ? t("before") : t("after")}>
      {rows.map((row, index) => (
        <div className="field-grid" key={index}>
          <label className="calc-field">
            <span>{t("segment")}</span>
            <input
              value={row.segment}
              onChange={(event) => update(period, index, "segment", event.target.value)}
            />
          </label>
          <label className="calc-field">
            <span>{t("sessions")}</span>
            <input
              type="number"
              min="1"
              value={row.sessions}
              onChange={(event) => update(period, index, "sessions", event.target.value)}
            />
          </label>
          <label className="calc-field">
            <span>{t("orders")}</span>
            <input
              type="number"
              min="0"
              value={row.orders}
              onChange={(event) => update(period, index, "orders", event.target.value)}
            />
          </label>
          {rows.length > 1 ? (
            <button
              type="button"
              className="secondary-button"
              style={{ alignSelf: "end", justifySelf: "start" }}
              onClick={() => remove(period, index)}
              aria-label={`${t("remove")}: ${row.segment || index + 1}`}
            >
              {t("remove")}
            </button>
          ) : null}
        </div>
      ))}
      <div className="ui-toolbar" style={{ marginTop: 12 }}>
        <button type="button" className="secondary-button" onClick={() => add(period)}>
          {t("add")}
        </button>
      </div>
    </SectionCard>
  );

  return (
    <div className="gen-workspace ui-cockpit">
      <SectionCard
        title={t("importTitle")}
        subtitle={t("importDescription")}
        actions={
          <>
            <button type="button" className="secondary-button" onClick={loadSample}>
              {t("loadSample")}
            </button>
            <ExportButton
              label={t("exportCsv")}
              filename="cvr-drop-analysis.csv"
              content={csvExport}
              mimeType="text/csv;charset=utf-8"
              disabled={!result}
            />
          </>
        }
      >
        <div className="field-grid">
          <label className="calc-field">
            <span>{t("dimension")}</span>
            <select value={dimension} onChange={(event) => setDimension(event.target.value)}>
              <option value="channel">{t("channel")}</option>
              <option value="device">{t("device")}</option>
              <option value="destination">{t("destination")}</option>
            </select>
          </label>
          <div className="ui-toolbar" style={{ alignItems: "flex-end" }}>
            <AnalysisDataImport locale={locale} onLoad={importRows} />
            {sourceName ? <span className="tool-hint">{sourceName}</span> : null}
          </div>
        </div>
      </SectionCard>

      <div className="field-grid">
        {editor("before", before)}
        {editor("after", after)}
      </div>

      <div className="ui-toolbar">
        <button type="button" className="primary-button" onClick={run}>
          {t("run")}
        </button>
      </div>

      {error ? (
        <AlertBanner tone="danger" role="alert">
          {error}
        </AlertBanner>
      ) : null}

      {result ? (
        <SectionCard title={t("total")} ariaLive="polite">
          <KpiGrid>
            <KpiCard label={t("before")} value={pct(result.previousCvr)} />
            <KpiCard label={t("after")} value={pct(result.currentCvr)} />
            <KpiCard
              label={t("change")}
              value={signedPct(result.change)}
              tone={result.change > 0 ? "positive" : result.change < 0 ? "negative" : "neutral"}
            />
            <KpiCard
              label={t("mix")}
              value={signedPct(result.mixEffect)}
              tone={
                result.mixEffect > 0 ? "positive" : result.mixEffect < 0 ? "negative" : "neutral"
              }
            />
            <KpiCard
              label={t("performance")}
              value={signedPct(result.performanceEffect)}
              tone={
                result.performanceEffect > 0
                  ? "positive"
                  : result.performanceEffect < 0
                    ? "negative"
                    : "neutral"
              }
            />
          </KpiGrid>

          <h4 className="ui-card-title" style={{ marginTop: 18 }}>
            {t("chartTitle")}
          </h4>
          <BarBreakdown
            ariaLabel={t("chartTitle")}
            items={result.rows.map((row) => {
              const totalImpact = row.mixEffect + row.performanceEffect;
              return {
                id: row.segment,
                label: row.segment,
                value: totalImpact,
                formattedValue: signedPct(totalImpact),
                tone: totalImpact > 0 ? "positive" : totalImpact < 0 ? "negative" : "neutral",
              };
            })}
          />

          <h4 className="ui-card-title" style={{ marginTop: 20 }}>
            {t("detail")}
          </h4>
          <div className="ui-table-wrap">
            <table className="ui-table">
              <thead>
                <tr>
                  <th>{t("segment")}</th>
                  <th>{t("mix")}</th>
                  <th>{t("performance")}</th>
                </tr>
              </thead>
              <tbody>
                {result.rows.map((row) => (
                  <tr key={row.segment}>
                    <td>{row.segment}</td>
                    <td>{signedPct(row.mixEffect)}</td>
                    <td>{signedPct(row.performanceEffect)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      ) : null}

      <MethodologyNote localText={t("local")} noteText={t("note")} />
    </div>
  );
}
