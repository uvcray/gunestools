"use client";

import { useCallback, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import {
  AlertBanner,
  ExportButton,
  KpiCard,
  KpiGrid,
  MethodologyNote,
  SectionCard,
} from "@/components/ui";
import { judgeAbTest } from "./logic.ts";

export function AbTestJudgeWorkspace({ locale }: { locale: "en" | "tr" }) {
  const t = useTranslations("AbTestJudge");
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

  const pct = useCallback(
    (value: number) =>
      new Intl.NumberFormat(tr ? "tr-TR" : "en-US", {
        style: "percent",
        maximumFractionDigits: 2,
      }).format(value),
    [tr],
  );
  const num = useCallback(
    (value: number) =>
      new Intl.NumberFormat(tr ? "tr-TR" : "en-US", { maximumFractionDigits: 3 }).format(value),
    [tr],
  );

  const briefMarkdown = useMemo(() => {
    if (!result) return "";
    return [
      `# ${t("summaryTitle")}`,
      "",
      `- **${t("control")} · ${t("cvr")}:** ${pct(result.controlRate)}`,
      `- **${t("treatment")} · ${t("cvr")}:** ${pct(result.treatmentRate)}`,
      `- **${t("lift")}:** ${pct(result.absoluteLift)}`,
      `- **${t("relative")}:** ${result.relativeLift === null ? t("notAvailable") : pct(result.relativeLift)}`,
      `- **${t("p")}:** ${num(result.pValue)}`,
      `- **${t("ci")}:** ${pct(result.confidenceInterval[0])} ${t("rangeSeparator")} ${pct(result.confidenceInterval[1])}`,
      `- **SRM:** ${result.srmDetected ? t("srmBad") : t("srmGood")} (p = ${num(result.srmPValue)})`,
      `- **${t("needed")}:** ${
        result.requiredControl === null
          ? t("notAvailable")
          : `${num(result.requiredControl)} / ${num(result.requiredTreatment!)}`
      }`,
      `- ${result.earlyLook ? t("early") : t("enough")}`,
      "",
      `> ${t("note")}`,
    ].join("\n");
  }, [num, pct, result, t]);

  const field = (label: string, value: string, change: (value: string) => void, min = "0") => (
    <label className="calc-field">
      <span>{label}</span>
      <input
        type="number"
        min={min}
        value={value}
        onChange={(event) => {
          change(event.target.value);
          setSubmitted(false);
        }}
      />
    </label>
  );

  const run = () => {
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
      setError(t("error"));
      setSubmitted(false);
    }
  };

  return (
    <div className="gen-workspace ui-cockpit">
      <div className="field-grid">
        <SectionCard title={t("control")}>
          {field(t("visitors"), controlVisitors, setControlVisitors, "1")}
          {field(t("conversions"), controlConversions, setControlConversions)}
          {field(t("revenue"), controlRevenue, setControlRevenue)}
        </SectionCard>
        <SectionCard title={t("treatment")}>
          {field(t("visitors"), treatmentVisitors, setTreatmentVisitors, "1")}
          {field(t("conversions"), treatmentConversions, setTreatmentConversions)}
          {field(t("revenue"), treatmentRevenue, setTreatmentRevenue)}
        </SectionCard>
      </div>

      <SectionCard title={t("settingsTitle")}>
        <div className="field-grid">
          {field(t("share"), share, setShare, "1")}
          {field(t("mde"), mde, setMde, "1")}
        </div>
      </SectionCard>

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
        <SectionCard
          title={t("summaryTitle")}
          ariaLive="polite"
          actions={
            <ExportButton
              label={t("exportBrief")}
              filename="ab-test-decision-brief.md"
              content={briefMarkdown}
              mimeType="text/markdown;charset=utf-8"
            />
          }
        >
          <div style={{ display: "grid", gap: 10, marginBottom: 16 }}>
            {result.srmDetected ? (
              <AlertBanner tone="danger" role="alert">
                {t("srmBad")} (p = {num(result.srmPValue)})
              </AlertBanner>
            ) : (
              <AlertBanner tone="success">
                {t("srmGood")} (p = {num(result.srmPValue)})
              </AlertBanner>
            )}
            <AlertBanner tone={result.earlyLook ? "warning" : "success"}>
              {result.earlyLook ? t("early") : t("enough")}
            </AlertBanner>
          </div>

          <KpiGrid>
            <KpiCard label={`${t("control")} · ${t("cvr")}`} value={pct(result.controlRate)} />
            <KpiCard label={`${t("treatment")} · ${t("cvr")}`} value={pct(result.treatmentRate)} />
            <KpiCard
              label={t("lift")}
              value={pct(result.absoluteLift)}
              tone={
                result.srmDetected
                  ? "neutral"
                  : result.absoluteLift > 0
                    ? "positive"
                    : result.absoluteLift < 0
                      ? "negative"
                      : "neutral"
              }
            />
            <KpiCard
              label={t("relative")}
              value={result.relativeLift === null ? t("notAvailable") : pct(result.relativeLift)}
            />
            <KpiCard
              label={t("p")}
              value={num(result.pValue)}
              tone={result.pValue < 0.05 && !result.srmDetected ? "positive" : "neutral"}
            />
            <KpiCard
              label={t("ci")}
              value={`${pct(result.confidenceInterval[0])} ${t("rangeSeparator")} ${pct(result.confidenceInterval[1])}`}
            />
            <KpiCard
              label={t("needed")}
              value={
                result.requiredControl === null
                  ? t("notAvailable")
                  : `${num(result.requiredControl)} / ${num(result.requiredTreatment!)}`
              }
            />
            {result.controlRevenuePerVisitor !== null &&
            result.treatmentRevenuePerVisitor !== null ? (
              <KpiCard
                label={t("revenuePer")}
                value={`${num(result.controlRevenuePerVisitor)} / ${num(result.treatmentRevenuePerVisitor)}`}
              />
            ) : null}
          </KpiGrid>
        </SectionCard>
      ) : null}

      <MethodologyNote localText={t("local")} noteText={t("note")} />
    </div>
  );
}
