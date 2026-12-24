"use client";
import { useMemo, useState } from "react";
import { judgeAbTest } from "./logic.ts";

export function AbTestJudgeWorkspace({ locale }: { locale: "en" | "tr" }) {
  const tr = locale === "tr";
  const [controlVisitors, setControlVisitors] = useState("10000");
  const [controlConversions, setControlConversions] = useState("1000");
  const [treatmentVisitors, setTreatmentVisitors] = useState("10000");
  const [treatmentConversions, setTreatmentConversions] = useState("1150");
  const [share, setShare] = useState("50");
  const [mde, setMde] = useState("10");
  const [controlRevenue, setControlRevenue] = useState("");
  const [treatmentRevenue, setTreatmentRevenue] = useState("");
  const [submitted, setSubmitted] = useState(true);
  const [error, setError] = useState("");
  const result = useMemo(() => {
    if (!submitted) return null;
    try {
      return judgeAbTest({
        control: {
          visitors: Number(controlVisitors),
          conversions: Number(controlConversions),
          ...(controlRevenue === "" ? {} : { revenue: Number(controlRevenue) }),
        },
        treatment: {
          visitors: Number(treatmentVisitors),
          conversions: Number(treatmentConversions),
          ...(treatmentRevenue === "" ? {} : { revenue: Number(treatmentRevenue) }),
        },
        plannedControlShare: Number(share) / 100,
        relativeMde: Number(mde) / 100,
      });
    } catch {
      return null;
    }
  }, [
    submitted,
    controlVisitors,
    controlConversions,
    treatmentVisitors,
    treatmentConversions,
    share,
    mde,
    controlRevenue,
    treatmentRevenue,
  ]);
  const pct = (v: number) =>
    new Intl.NumberFormat(tr ? "tr-TR" : "en-US", {
      style: "percent",
      maximumFractionDigits: 2,
    }).format(v);
  const num = (v: number) =>
    new Intl.NumberFormat(tr ? "tr-TR" : "en-US", { maximumFractionDigits: 3 }).format(v);
  const t = tr
    ? {
        control: "Kontrol varyantı",
        treatment: "Test varyantı",
        visitors: "Ziyaretçi",
        conversions: "Dönüşüm",
        revenue: "Gelir toplamı (isteğe bağlı)",
        share: "Planlanan kontrol trafik payı (%)",
        mde: "Minimum tespit edilebilir etki (%)",
        run: "Testi değerlendir",
        cvr: "Dönüşüm oranı",
        lift: "Mutlak fark",
        relative: "Göreli fark",
        p: "İki yönlü p-değeri",
        ci: "%95 güven aralığı",
        srm: "Örneklem oranı kontrolü (SRM)",
        srmBad: "SRM tespit edildi. Kazanan ilan edilemez.",
        srmGood: "SRM tespit edilmedi.",
        early: "Planlanan örnekleme ulaşılmadı. Sonuç erken olabilir.",
        enough: "Planlanan örneklem eşiğine ulaşıldı.",
        needed: "Hedef örneklem (kontrol / test)",
        revenuePer: "Ziyaretçi başı gelir (betimsel)",
        note: "Gelir yalnızca betimsel gösterilir, anlamlılık testi yapılmaz. Sonuçlar nedensellik garantisi değildir.",
        error: "Girdileri kontrol et. Ziyaretçi ve dönüşüm sayıları geçerli olmalı.",
      }
    : {
        control: "Control variant",
        treatment: "Treatment variant",
        visitors: "Visitors",
        conversions: "Conversions",
        revenue: "Total revenue (optional)",
        share: "Planned control traffic share (%)",
        mde: "Minimum detectable effect (%)",
        run: "Evaluate test",
        cvr: "Conversion rate",
        lift: "Absolute difference",
        relative: "Relative difference",
        p: "Two-sided p-value",
        ci: "95% confidence interval",
        srm: "Sample-ratio mismatch (SRM)",
        srmBad: "SRM detected. A winner must not be declared.",
        srmGood: "No SRM detected.",
        early: "Planned sample size not reached. This may be an early look.",
        enough: "Planned sample threshold reached.",
        needed: "Required sample (control / treatment)",
        revenuePer: "Revenue per visitor (descriptive)",
        note: "Revenue is descriptive only and is not significance-tested. Results do not establish causality.",
        error: "Check inputs. Visitor and conversion counts must be valid.",
      };
  const field = (label: string, value: string, change: (v: string) => void, min = "0") => (
    <label className="calc-field">
      <span>{label}</span>
      <input
        type="number"
        min={min}
        value={value}
        onChange={(e) => {
          change(e.target.value);
          setSubmitted(false);
        }}
      />
    </label>
  );
  return (
    <div className="gen-workspace">
      <div className="field-grid">
        <section className="workspace-card">
          <h3>{t.control}</h3>
          {field(t.visitors, controlVisitors, setControlVisitors, "1")}
          {field(t.conversions, controlConversions, setControlConversions)}
          {field(t.revenue, controlRevenue, setControlRevenue)}
        </section>
        <section className="workspace-card">
          <h3>{t.treatment}</h3>
          {field(t.visitors, treatmentVisitors, setTreatmentVisitors, "1")}
          {field(t.conversions, treatmentConversions, setTreatmentConversions)}
          {field(t.revenue, treatmentRevenue, setTreatmentRevenue)}
        </section>
      </div>
      <div className="field-grid">
        {field(t.share, share, setShare, "1")}
        {field(t.mde, mde, setMde, "1")}
      </div>
      <button
        type="button"
        className="primary-button"
        onClick={() => {
          try {
            judgeAbTest({
              control: {
                visitors: Number(controlVisitors),
                conversions: Number(controlConversions),
                ...(controlRevenue === "" ? {} : { revenue: Number(controlRevenue) }),
              },
              treatment: {
                visitors: Number(treatmentVisitors),
                conversions: Number(treatmentConversions),
                ...(treatmentRevenue === "" ? {} : { revenue: Number(treatmentRevenue) }),
              },
              plannedControlShare: Number(share) / 100,
              relativeMde: Number(mde) / 100,
            });
            setError("");
            setSubmitted(true);
          } catch {
            setError(t.error);
            setSubmitted(false);
          }
        }}
      >
        {t.run}
      </button>
      {error ? (
        <p className="gen-error" role="alert">
          {error}
        </p>
      ) : null}
      {result ? (
        <section className="workspace-card" aria-live="polite">
          {result.srmDetected ? (
            <p className="gen-error" role="alert">
              {t.srmBad} (p = {num(result.srmPValue)})
            </p>
          ) : (
            <p className="tool-hint">
              {t.srmGood} (p = {num(result.srmPValue)})
            </p>
          )}
          <div className="field-grid">
            <div>
              <span>
                {t.control} · {t.cvr}
              </span>
              <strong>{pct(result.controlRate)}</strong>
            </div>
            <div>
              <span>
                {t.treatment} · {t.cvr}
              </span>
              <strong>{pct(result.treatmentRate)}</strong>
            </div>
            <div>
              <span>{t.lift}</span>
              <strong>{pct(result.absoluteLift)}</strong>
            </div>
            <div>
              <span>{t.relative}</span>
              <strong>
                {result.relativeLift === null
                  ? tr
                    ? "Hesaplanamadı"
                    : "N/A"
                  : pct(result.relativeLift)}
              </strong>
            </div>
            <div>
              <span>{t.p}</span>
              <strong>{num(result.pValue)}</strong>
            </div>
            <div>
              <span>{t.ci}</span>
              <strong>
                {pct(result.confidenceInterval[0])} {tr ? "ile" : "to"}{" "}
                {pct(result.confidenceInterval[1])}
              </strong>
            </div>
          </div>
          <h3>{t.needed}</h3>
          <p>
            {result.requiredControl === null
              ? tr
                ? "Hesaplanamadı"
                : "N/A"
              : `${num(result.requiredControl)} / ${num(result.requiredTreatment!)}`}
          </p>
          <p className={result.earlyLook ? "gen-error" : "tool-hint"}>
            {result.earlyLook ? t.early : t.enough}
          </p>
          {result.controlRevenuePerVisitor !== null &&
          result.treatmentRevenuePerVisitor !== null ? (
            <>
              <h3>{t.revenuePer}</h3>
              <p>
                {num(result.controlRevenuePerVisitor)} / {num(result.treatmentRevenuePerVisitor)}
              </p>
            </>
          ) : null}
          <p className="tool-hint">{t.note}</p>
        </section>
      ) : null}
      <p className="calc-local-note">
        {tr
          ? "Hesaplamalar tarayıcında yapılır. Veriler sunucuya gönderilmez."
          : "Calculations run in your browser. Data is not sent to a server."}
      </p>
    </div>
  );
}
