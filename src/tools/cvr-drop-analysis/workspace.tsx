"use client";
import { useMemo, useState } from "react";
import { decomposeCvrChange, type CvrSegmentInput } from "./logic.ts";
import { AnalysisDataImport } from "@/components/analysis-data-import";
const initial0 = [
  { segment: "Organic", sessions: 1200, orders: 96 },
  { segment: "Paid Search", sessions: 800, orders: 48 },
];
const initial1 = [
  { segment: "Organic", sessions: 900, orders: 81 },
  { segment: "Paid Search", sessions: 1100, orders: 55 },
];

export function CvrDropAnalysisWorkspace({ locale }: { locale: "en" | "tr" }) {
  const tr = locale === "tr";
  const [before, setBefore] = useState<CvrSegmentInput[]>(initial0);
  const [after, setAfter] = useState<CvrSegmentInput[]>(initial1);
  const [dimension, setDimension] = useState("channel");
  const [ready, setReady] = useState(true);
  const [error, setError] = useState("");
  const [sourceName, setSourceName] = useState("");
  const requiredHeaders = [
    "segment",
    "previous_sessions",
    "previous_orders",
    "current_sessions",
    "current_orders",
  ].join(", ");
  const headerError = tr
    ? `Gerekli sütunlar: ${requiredHeaders}.`
    : `Required columns: ${requiredHeaders}.`;
  const importDescription = tr
    ? "Her satır bir segmenttir. Önceki ve mevcut dönem sütunlarını birlikte içe aktar."
    : "Each row is a segment. Import previous and current period columns together.";
  const t = tr
    ? {
        dimension: "Segment boyutu",
        channel: "Kanal",
        device: "Cihaz",
        destination: "Destinasyon",
        before: "Önceki dönem",
        after: "Sonraki dönem",
        segment: "Segment",
        sessions: "Oturum",
        orders: "Sipariş",
        add: "Segment ekle",
        remove: "Kaldır",
        run: "CVR değişimini ayrıştır",
        total: "Toplam CVR",
        mix: "Karma etkisi",
        performance: "Performans etkisi",
        detail: "Segment katkıları",
        error: "Benzersiz segment adı, sıfırdan büyük oturum ve oturumu aşmayan sipariş gir.",
        local: "Hesaplamalar tarayıcında yapılır. Veriler sunucuya gönderilmez.",
        note: "Karma ve performans etkilerinin toplamı, toplam CVR değişimine eşittir.",
      }
    : {
        dimension: "Segment dimension",
        channel: "Channel",
        device: "Device",
        destination: "Destination",
        before: "Previous period",
        after: "Current period",
        segment: "Segment",
        sessions: "Sessions",
        orders: "Orders",
        add: "Add segment",
        remove: "Remove",
        run: "Decompose CVR change",
        total: "Overall CVR",
        mix: "Mix effect",
        performance: "Performance effect",
        detail: "Segment contributions",
        error:
          "Enter unique segment names, sessions above zero, and orders no greater than sessions.",
        local: "Calculations run in your browser. Data is not sent to a server.",
        note: "The mix and performance effects sum to the total CVR change.",
      };
  const result = useMemo(() => {
    if (!ready) return null;
    try {
      return decomposeCvrChange(before, after);
    } catch {
      return null;
    }
  }, [before, after, ready]);
  const pct = (v: number) =>
    new Intl.NumberFormat(tr ? "tr-TR" : "en-US", {
      style: "percent",
      maximumFractionDigits: 2,
    }).format(v);
  const update = (p: "before" | "after", i: number, key: keyof CvrSegmentInput, value: string) => {
    const setter = p === "before" ? setBefore : setAfter;
    setter((rows) =>
      rows.map((row, index) =>
        index === i ? { ...row, [key]: key === "segment" ? value : Number(value) } : row,
      ),
    );
    setReady(false);
  };
  const add = (p: "before" | "after") => {
    (p === "before" ? setBefore : setAfter)((rows) => [
      ...rows,
      { segment: "", sessions: 0, orders: 0 },
    ]);
    setReady(false);
  };
  const remove = (p: "before" | "after", i: number) => {
    (p === "before" ? setBefore : setAfter)((rows) =>
      rows.length > 1 ? rows.filter((_, index) => index !== i) : rows,
    );
    setReady(false);
  };
  const editor = (p: "before" | "after", rows: CvrSegmentInput[]) => (
    <section className="workspace-card">
      <h3>{p === "before" ? t.before : t.after}</h3>
      {rows.map((row, i) => (
        <div className="field-grid" key={i}>
          <label className="calc-field">
            <span>{t.segment}</span>
            <input value={row.segment} onChange={(e) => update(p, i, "segment", e.target.value)} />
          </label>
          <label className="calc-field">
            <span>{t.sessions}</span>
            <input
              type="number"
              min="1"
              value={row.sessions}
              onChange={(e) => update(p, i, "sessions", e.target.value)}
            />
          </label>
          <label className="calc-field">
            <span>{t.orders}</span>
            <input
              type="number"
              min="0"
              value={row.orders}
              onChange={(e) => update(p, i, "orders", e.target.value)}
            />
          </label>
          {rows.length > 1 ? (
            <button
              type="button"
              className="secondary-button"
              onClick={() => remove(p, i)}
              aria-label={`${t.remove}: ${row.segment || i + 1}`}
            >
              {t.remove}
            </button>
          ) : null}
        </div>
      ))}
      <button type="button" className="secondary-button" onClick={() => add(p)}>
        {t.add}
      </button>
    </section>
  );
  const run = () => {
    try {
      decomposeCvrChange(before, after);
      setError("");
      setReady(true);
    } catch {
      setError(t.error);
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
      setError(headerError);
      return;
    }
    try {
      const parsed = rows
        .filter((row) => row.some((value) => value.trim()))
        .map((row) => {
          const segment = row[indexes.segment]?.trim() ?? "";
          if (!segment) throw new Error("invalid-row");
          const previousSessions = parseWholeCell(row[indexes.beforeSessions]);
          const previousOrders = parseWholeCell(row[indexes.beforeOrders]);
          const currentSessions = parseWholeCell(row[indexes.afterSessions]);
          const currentOrders = parseWholeCell(row[indexes.afterOrders]);
          return {
            before: {
              segment,
              sessions: previousSessions,
              orders: previousOrders,
            },
            after: {
              segment,
              sessions: currentSessions,
              orders: currentOrders,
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
      setError(t.error);
      setReady(false);
    }
  };
  return (
    <div className="gen-workspace">
      <label className="calc-field">
        <span>{t.dimension}</span>
        <select value={dimension} onChange={(e) => setDimension(e.target.value)}>
          <option value="channel">{t.channel}</option>
          <option value="device">{t.device}</option>
          <option value="destination">{t.destination}</option>
        </select>
      </label>
      <section className="workspace-card">
        <div className="workspace-heading">
          <h3>{tr ? "Veri içe aktarımı" : "Import data"}</h3>
          {sourceName ? <span className="tool-hint">{sourceName}</span> : null}
        </div>
        <p className="workspace-note">{importDescription}</p>
        <AnalysisDataImport locale={locale} onLoad={importRows} />
      </section>
      <div className="field-grid">
        {editor("before", before)}
        {editor("after", after)}
      </div>
      <button type="button" className="primary-button" onClick={run}>
        {t.run}
      </button>
      {error ? (
        <p className="gen-error" role="alert">
          {error}
        </p>
      ) : null}
      {result ? (
        <section className="workspace-card" aria-live="polite">
          <h3>{t.total}</h3>
          <div className="field-grid">
            <div>
              <span>{t.before}</span>
              <strong>{pct(result.previousCvr)}</strong>
            </div>
            <div>
              <span>{t.after}</span>
              <strong>{pct(result.currentCvr)}</strong>
            </div>
            <div>
              <span>{tr ? "Değişim" : "Change"}</span>
              <strong>{pct(result.change)}</strong>
            </div>
            <div>
              <span>{t.mix}</span>
              <strong>{pct(result.mixEffect)}</strong>
            </div>
            <div>
              <span>{t.performance}</span>
              <strong>{pct(result.performanceEffect)}</strong>
            </div>
          </div>
          <h3>{t.detail}</h3>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t.segment}</th>
                  <th>{t.mix}</th>
                  <th>{t.performance}</th>
                </tr>
              </thead>
              <tbody>
                {result.rows.map((row) => (
                  <tr key={row.segment}>
                    <td>{row.segment}</td>
                    <td>{pct(row.mixEffect)}</td>
                    <td>{pct(row.performanceEffect)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="tool-hint">{t.note}</p>
        </section>
      ) : null}
      <p className="calc-local-note">{t.local}</p>
    </div>
  );
}
