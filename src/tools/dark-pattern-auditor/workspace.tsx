"use client";

import { useState } from "react";
import { analyzeDarkPatterns, type DarkPatternFinding } from "./logic.ts";

const MAX_HTML_LENGTH = 200_000;
const manualOptions = {
  tr: [
    "Reddetme seçeneği kabul seçeneğinden daha zor bulunuyor",
    "Abonelik veya satın alma iptali gereksiz derecede zor",
    "Toplam ücret veya zorunlu maliyetler geç gösteriliyor",
    "Önemli koşullar karar anında gizleniyor",
  ],
  en: [
    "Decline is harder to find than accept",
    "Canceling a subscription or purchase is unnecessarily difficult",
    "Total price or mandatory costs appear late",
    "Important terms are hidden at the decision point",
  ],
};

export function DarkPatternAuditorWorkspace({ locale }: { locale: "en" | "tr" }) {
  const tr = locale === "tr";
  const [html, setHtml] = useState(
    '<p>Son 2 ürün! Yalnızca bugün geçerli.</p><label><input type="checkbox" checked> Bülten aboneliği</label><p>Ek ücret checkout aşamasında gösterilir.</p>',
  );
  const [checks, setChecks] = useState<string[]>([]);
  const [findings, setFindings] = useState<DarkPatternFinding[] | null>(null);
  const [error, setError] = useState("");
  const t = tr
    ? {
        html: "İncelenecek HTML",
        hint: "HTML metni tarayıcıda DOMParser ile incelenir. İçerik sayfaya eklenmez veya çalıştırılmaz.",
        checklist: "Manuel kontrol listesi",
        analyze: "Denetimi çalıştır",
        findings: "İncelenmesi gereken bulgular",
        none: "Belirgin otomatik bulgu yok. Manuel kontrol listesini de gözden geçir.",
        urgency: "Aciliyet veya kıtlık ifadesi",
        preselected: "Önceden seçili kutu",
        fee: "Ek ücret ifadesi",
        persuasive: "Yönlendirici ifade",
        manual: "Manuel inceleme",
        evidence: "Kanıt",
        confidence: "Güven",
        recommendation: "Düzeltme önerisi",
        low: "Düşük",
        medium: "Orta",
        high: "Yüksek",
        error: "HTML 200 KB sınırını aşmamalı.",
        disclaimer:
          "Bu araç yalnızca inceleme sinyalleri sunar. Bulgular hukuki ihlal tespiti değildir ve hukuki görüş değildir.",
        local: "HTML yalnızca tarayıcında işlenir; sunucuya gönderilmez ve saklanmaz.",
      }
    : {
        html: "HTML to review",
        hint: "HTML is inspected in the browser with DOMParser. It is never inserted into the page or executed.",
        checklist: "Manual review checklist",
        analyze: "Run audit",
        findings: "Findings to review",
        none: "No clear automated signals. Review the manual checklist as well.",
        urgency: "Urgency or scarcity wording",
        preselected: "Preselected checkbox",
        fee: "Extra-fee wording",
        persuasive: "Persuasive wording",
        manual: "Manual review",
        evidence: "Evidence",
        confidence: "Confidence",
        recommendation: "Recommendation",
        low: "Low",
        medium: "Medium",
        high: "High",
        error: "HTML must not exceed 200 KB.",
        disclaimer:
          "This tool provides review signals only. Findings are not legal violations and this is not legal advice.",
        local: "HTML is processed in your browser only. It is not sent to a server or stored.",
      };
  const kindNames = {
    urgency: t.urgency,
    preselected: t.preselected,
    "extra-fee": t.fee,
    persuasive: t.persuasive,
    "manual-review": t.manual,
  };
  function run() {
    if (html.length > MAX_HTML_LENGTH) {
      setError(t.error);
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
      setError(t.error);
    }
  }
  return (
    <div className="gen-workspace">
      <section className="workspace-card">
        <h3>{t.html}</h3>
        <label className="calc-field">
          <span>{t.html}</span>
          <textarea rows={9} value={html} onChange={(event) => setHtml(event.target.value)} />
        </label>
        <p className="workspace-note">{t.hint}</p>
        <h3>{t.checklist}</h3>
        <div className="field-grid">
          {manualOptions[tr ? "tr" : "en"].map((option) => (
            <label key={option}>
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
              {option}
            </label>
          ))}
        </div>
        <button type="button" className="primary-button" onClick={run}>
          {t.analyze}
        </button>
        {error ? (
          <p className="gen-error" role="alert">
            {error}
          </p>
        ) : null}
      </section>
      {findings ? (
        <section className="workspace-card">
          <h3>{t.findings}</h3>
          {findings.length ? (
            findings.map((finding, index) => (
              <article key={`${finding.kind}-${index}`}>
                <h4>{kindNames[finding.kind]}</h4>
                <p>
                  <strong>{t.evidence}:</strong> {finding.evidence}
                </p>
                <p>
                  <strong>{t.confidence}:</strong> {t[finding.confidence]}
                </p>
                <p>
                  <strong>{t.recommendation}:</strong> {finding.recommendation}
                </p>
              </article>
            ))
          ) : (
            <p>{t.none}</p>
          )}
        </section>
      ) : null}
      <p className="workspace-note">{t.disclaimer}</p>
      <p className="workspace-note">{t.local}</p>
    </div>
  );
}
