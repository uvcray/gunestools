"use client";
import { useMemo, useState } from "react";
import { decomposeCvrChange, type CvrSegmentInput } from "./logic.ts";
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
  return (
    <div className="gen-workspace">
      <label className="calc-field">
        <span>{t.dimension}</span>
        <select
          value={dimension}
          onChange={(e) => {
            setDimension(e.target.value);
            setReady(false);
          }}
        >
          <option value="channel">{t.channel}</option>
          <option value="device">{t.device}</option>
          <option value="destination">{t.destination}</option>
        </select>
      </label>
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
