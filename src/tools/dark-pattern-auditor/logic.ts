export type DarkPatternKind =
  | "urgency"
  | "preselected"
  | "extra-fee"
  | "persuasive"
  | "manual-review";

export type DarkPatternFinding = {
  kind: DarkPatternKind;
  evidence: string;
  confidence: "low" | "medium" | "high";
  recommendation: string;
};

export type DarkPatternSignals = {
  text: string;
  preselectedCheckboxes?: string[];
  manualChecks?: string[];
};

const patterns = {
  urgency:
    /\b(son\s+(\d+\s+)?(ürün|adet|dakika|saat)|yalnızca\s+bugün|son\s+şans|limited\s+time|only\s+\d+\s+left|hurry|countdown|ends\s+soon)\b/i,
  extraFee:
    /\b(kargo\s+ücreti|hizmet\s+bedeli|işlem\s+ücreti|ek\s+ücret|service\s+fee|handling\s+fee|shipping\s+fee|additional\s+fee)\b/i,
  persuasive:
    /\b(fırsatı\s+kaçırma|kaçırma|hemen\s+satın\s+al|you\s+don't\s+want\s+to\s+miss|best\s+choice|recommended\s+for\s+you|don't\s+miss\s+out)\b/i,
};

function firstEvidence(text: string, pattern: RegExp) {
  const match = text.match(pattern);
  if (!match || match.index === undefined) return null;
  return text
    .slice(Math.max(0, match.index - 45), Math.min(text.length, match.index + match[0].length + 45))
    .trim();
}

export function analyzeDarkPatterns(signals: DarkPatternSignals): DarkPatternFinding[] {
  if (typeof signals.text !== "string") throw new Error("Text content is required");
  const findings: DarkPatternFinding[] = [];
  const urgency = firstEvidence(signals.text, patterns.urgency);
  if (urgency) {
    findings.push({
      kind: "urgency",
      evidence: urgency,
      confidence: "medium",
      recommendation:
        "Show a deadline or stock claim only when it is accurate, verifiable, and clearly explained.",
    });
  }
  for (const label of signals.preselectedCheckboxes ?? []) {
    findings.push({
      kind: "preselected",
      evidence: label || "A checkbox is checked in the supplied HTML.",
      confidence: "high",
      recommendation:
        "Do not preselect optional add-ons, marketing consent, or paid services. Require an intentional user choice.",
    });
  }
  const extraFee = firstEvidence(signals.text, patterns.extraFee);
  if (extraFee) {
    findings.push({
      kind: "extra-fee",
      evidence: extraFee,
      confidence: "low",
      recommendation:
        "Disclose mandatory and optional fees before the user commits, with a clear itemized total.",
    });
  }
  const persuasive = firstEvidence(signals.text, patterns.persuasive);
  if (persuasive) {
    findings.push({
      kind: "persuasive",
      evidence: persuasive,
      confidence: "low",
      recommendation: "Use neutral language and make accept and decline choices equally clear.",
    });
  }
  for (const check of signals.manualChecks ?? []) {
    findings.push({
      kind: "manual-review",
      evidence: check,
      confidence: "medium",
      recommendation:
        "Review this flow manually with keyboard and screen-reader navigation, and provide a clear, reversible choice.",
    });
  }
  return findings;
}
