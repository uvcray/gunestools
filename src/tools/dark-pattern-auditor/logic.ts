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
  locale?: "en" | "tr";
};

const MAX_EVIDENCE_PER_KIND = 5;

const patterns = {
  urgency:
    /(?<![\p{L}\p{N}])(son\s+(\d+\s+)?(ürün|adet|dakika|saat)|yalnızca\s+bugün|son\s+şans|limited\s+time|only\s+\d+\s+left|hurry|countdown|ends\s+soon)(?![\p{L}\p{N}])/giu,
  extraFee:
    /(?<![\p{L}\p{N}])(kargo\s+ücreti|hizmet\s+bedeli|işlem\s+ücreti|ek\s+ücret|service\s+fee|handling\s+fee|shipping\s+fee|additional\s+fee)(?![\p{L}\p{N}])/giu,
  persuasive:
    /(?<![\p{L}\p{N}])(fırsatı\s+kaçırma|kaçırma|hemen\s+satın\s+al|you\s+don't\s+want\s+to\s+miss|best\s+choice|recommended\s+for\s+you|don't\s+miss\s+out)(?![\p{L}\p{N}])/giu,
};

const recommendations = {
  en: {
    urgency:
      "Show a deadline or stock claim only when it is accurate, verifiable, and clearly explained.",
    preselected:
      "Do not preselect optional add-ons, marketing consent, or paid services. Require an intentional user choice.",
    extraFee:
      "Disclose mandatory and optional fees before the user commits, with a clear itemized total.",
    persuasive: "Use neutral language and make accept and decline choices equally clear.",
    manual:
      "Review this flow manually with keyboard and screen-reader navigation, and provide a clear, reversible choice.",
    checkboxFallback: "A checkbox is checked in the supplied HTML.",
  },
  tr: {
    urgency:
      "Süre veya stok kısıtı ifadelerini yalnızca doğru, doğrulanabilir ve açıkça açıklanmış olduğunda göster.",
    preselected:
      "İsteğe bağlı eklentileri, pazarlama izinlerini veya ücretli hizmetleri önceden seçili getirme; kullanıcının bilinçli seçimini bekle.",
    extraFee:
      "Zorunlu ve isteğe bağlı tüm ücretleri kullanıcı onay vermeden önce kalem kalem ve toplam tutarla birlikte göster.",
    persuasive: "Tarafsız bir dil kullan; kabul ve ret seçeneklerini eşit görünürlükte sun.",
    manual:
      "Bu akışı klavye ve ekran okuyucu ile manuel olarak incele; açık ve geri alınabilir bir seçim sun.",
    checkboxFallback: "Paylaşılan HTML içinde önceden seçili bir onay kutusu var.",
  },
} as const;

function foldTurkishCase(text: string): string {
  // Normalize with Turkish case rules so İ/i and I/ı fold predictably without shifting string length.
  return Array.from(text, (ch) => {
    if (ch === "İ") return "i";
    if (ch === "I") return "ı";
    const lower = ch.toLocaleLowerCase("tr-TR");
    return lower.length === ch.length ? lower : ch;
  }).join("");
}

function collectEvidence(originalText: string, foldedText: string, pattern: RegExp): string[] {
  const regex = new RegExp(pattern.source, pattern.flags);
  const snippets: string[] = [];
  const seen = new Set<string>();
  let match: RegExpExecArray | null;
  while ((match = regex.exec(foldedText)) !== null && snippets.length < MAX_EVIDENCE_PER_KIND) {
    const start = Math.max(0, match.index - 45);
    const end = Math.min(originalText.length, match.index + match[0].length + 45);
    const snippet = originalText.slice(start, end).trim();
    if (snippet && !seen.has(snippet)) {
      seen.add(snippet);
      snippets.push(snippet);
    }
    if (match[0].length === 0) regex.lastIndex += 1;
  }
  return snippets;
}

export function analyzeDarkPatterns(signals: DarkPatternSignals): DarkPatternFinding[] {
  if (typeof signals.text !== "string") throw new Error("Text content is required");
  const copy = recommendations[signals.locale === "tr" ? "tr" : "en"];
  const folded = foldTurkishCase(signals.text);
  const findings: DarkPatternFinding[] = [];

  for (const evidence of collectEvidence(signals.text, folded, patterns.urgency)) {
    findings.push({
      kind: "urgency",
      evidence,
      confidence: "medium",
      recommendation: copy.urgency,
    });
  }
  for (const label of signals.preselectedCheckboxes ?? []) {
    findings.push({
      kind: "preselected",
      evidence: label || copy.checkboxFallback,
      confidence: "high",
      recommendation: copy.preselected,
    });
  }
  for (const evidence of collectEvidence(signals.text, folded, patterns.extraFee)) {
    findings.push({
      kind: "extra-fee",
      evidence,
      confidence: "low",
      recommendation: copy.extraFee,
    });
  }
  for (const evidence of collectEvidence(signals.text, folded, patterns.persuasive)) {
    findings.push({
      kind: "persuasive",
      evidence,
      confidence: "low",
      recommendation: copy.persuasive,
    });
  }
  for (const check of signals.manualChecks ?? []) {
    findings.push({
      kind: "manual-review",
      evidence: check,
      confidence: "medium",
      recommendation: copy.manual,
    });
  }
  return findings;
}
