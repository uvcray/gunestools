"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import {
  AlertBanner,
  ExportButton,
  KpiCard,
  KpiGrid,
  MethodologyNote,
  SectionCard,
  StatusBadge,
} from "@/components/ui";
import { analyzeDarkPatterns, type DarkPatternFinding } from "./logic.ts";

const MAX_HTML_LENGTH = 200_000;

export function DarkPatternAuditorWorkspace({ locale }: { locale: "en" | "tr" }) {
  const t = useTranslations("DarkPatternAuditor");
  const manualOptions = t.raw("manualOptions") as string[];
  const [html, setHtml] = useState(
    '<p>Son 2 ürün! Yalnızca bugün geçerli.</p><label><input type="checkbox" checked> Bülten aboneliği</label><p>Ek ücret checkout aşamasında gösterilir.</p>',
  );
  const [checks, setChecks] = useState<string[]>([]);
  const [findings, setFindings] = useState<DarkPatternFinding[] | null>(null);
  const [error, setError] = useState("");

  const kindNames = useMemo(
    () => ({
      urgency: t("urgency"),
      preselected: t("preselected"),
      "extra-fee": t("fee"),
      persuasive: t("persuasive"),
      "manual-review": t("manual"),
    }),
    [t],
  );

  function run() {
    if (html.length > MAX_HTML_LENGTH) {
      setError(t("error"));
      setFindings(null);
      return;
    }
    try {
      const parsed = new DOMParser().parseFromString(html, "text/html");
      const text = parsed.body.textContent ?? "";
      const preselectedCheckboxes = Array.from(
        parsed.querySelectorAll<HTMLInputElement>('input[type="checkbox"][checked]'),
      ).map((input) => {
        const label = input.closest("label")?.textContent?.trim();
        const linked = input.id
          ? parsed
              .querySelector<HTMLLabelElement>(`label[for="${CSS.escape(input.id)}"]`)
              ?.textContent?.trim()
          : "";
        return label || linked || "Checked checkbox";
      });
      setFindings(
        analyzeDarkPatterns({ text, preselectedCheckboxes, manualChecks: checks, locale }),
      );
      setError("");
    } catch {
      setFindings(null);
      setError(t("error"));
    }
  }

  const summary = useMemo(() => {
    if (!findings) return null;
    return {
      total: findings.length,
      high: findings.filter((item) => item.confidence === "high").length,
      medium: findings.filter((item) => item.confidence === "medium").length,
      low: findings.filter((item) => item.confidence === "low").length,
    };
  }, [findings]);

  const markdownReport = useMemo(() => {
    if (!findings || !findings.length) return "";
    return [
      `# ${t("findings")}`,
      "",
      ...findings.flatMap((finding, index) => [
        `## ${index + 1}. ${kindNames[finding.kind]} (${t(finding.confidence)})`,
        `- **${t("evidence")}:** ${finding.evidence}`,
        `- **${t("recommendation")}:** ${finding.recommendation}`,
        "",
      ]),
      `> ${t("disclaimer")}`,
    ].join("\n");
  }, [findings, kindNames, t]);

  return (
    <div className="gen-workspace ui-cockpit">
      <SectionCard title={t("html")} subtitle={t("hint")}>
        <div style={{ display: "grid", gap: 14 }}>
          <label className="calc-field">
            <span>{t("html")}</span>
            <textarea rows={9} value={html} onChange={(event) => setHtml(event.target.value)} />
          </label>
          <div>
            <h4 className="ui-card-title" style={{ marginBottom: 10 }}>
              {t("checklist")}
            </h4>
            <div className="field-grid">
              {manualOptions.map((option) => (
                <label key={option} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <input
                    type="checkbox"
                    checked={checks.includes(option)}
                    onChange={(event) =>
                      setChecks((current) =>
                        event.target.checked
                          ? [...current, option]
                          : current.filter((item) => item !== option),
                      )
                    }
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          </div>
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
          title={t("findings")}
          ariaLive="polite"
          actions={
            <ExportButton
              label={t("exportMarkdown")}
              filename="dark-pattern-audit.md"
              content={markdownReport}
              mimeType="text/markdown;charset=utf-8"
              disabled={!markdownReport}
            />
          }
        >
          <KpiGrid>
            <KpiCard label={t("total")} value={String(summary.total)} />
            <KpiCard
              label={t("high")}
              value={String(summary.high)}
              tone={summary.high > 0 ? "negative" : "neutral"}
            />
            <KpiCard
              label={t("medium")}
              value={String(summary.medium)}
              tone={summary.medium > 0 ? "warning" : "neutral"}
            />
            <KpiCard label={t("low")} value={String(summary.low)} />
          </KpiGrid>

          {findings.length ? (
            <div className="ui-finding-grid" style={{ marginTop: 16 }}>
              {findings.map((finding, index) => (
                <article className="ui-finding-card" key={`${finding.kind}-${index}`}>
                  <div className="ui-finding-head">
                    <strong>{kindNames[finding.kind]}</strong>
                    <StatusBadge tone={finding.confidence}>
                      {t("confidence")}: {t(finding.confidence)}
                    </StatusBadge>
                  </div>
                  <p>
                    <strong>{t("evidence")}:</strong> {finding.evidence}
                  </p>
                  <p>
                    <strong>{t("recommendation")}:</strong> {finding.recommendation}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <div style={{ marginTop: 14 }}>
              <AlertBanner tone="success">{t("none")}</AlertBanner>
            </div>
          )}
        </SectionCard>
      ) : null}

      <MethodologyNote localText={t("local")} disclaimerText={t("disclaimer")} />
    </div>
  );
}
