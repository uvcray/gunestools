import test from "node:test";
import assert from "node:assert/strict";
import { analyzeDarkPatterns } from "./logic.ts";

test("flags urgency language with evidence and a recommendation", () => {
  const findings = analyzeDarkPatterns({ text: "Son 2 ürün! Yalnızca bugün geçerli." });
  assert.equal(findings[0].kind, "urgency");
  assert.match(findings[0].evidence, /Son 2 ürün/i);
  assert.ok(findings[0].recommendation);
});

test("flags preselected optional checkboxes", () => {
  const findings = analyzeDarkPatterns({
    text: "Checkout",
    preselectedCheckboxes: ["Bülten aboneliği"],
  });
  assert.equal(findings[0].kind, "preselected");
  assert.match(findings[0].evidence, /Bülten/);
  assert.equal(findings[0].confidence, "high");
});

test("detects extra fee and persuasive wording without claiming a legal violation", () => {
  const findings = analyzeDarkPatterns({ text: "Ek ücret ve fırsatı kaçırma." });
  assert.deepEqual(
    findings.map((finding) => finding.kind),
    ["extra-fee", "persuasive"],
  );
  assert.ok(findings.every((finding) => finding.confidence === "low"));
});

test("includes manual checklist findings", () => {
  const findings = analyzeDarkPatterns({ text: "", manualChecks: ["İptal akışı zor bulunuyor"] });
  assert.equal(findings[0].kind, "manual-review");
});

test("returns no findings for neutral content", () => {
  assert.deepEqual(analyzeDarkPatterns({ text: "Sepet özeti ve toplam tutar" }), []);
});

test("matches Turkish uppercase phrases with Unicode boundaries and localizes recommendations", () => {
  const findings = analyzeDarkPatterns({
    text: "İŞLEM ÜCRETİ uygulanır. HEMEN SATIN AL! Son 2 ürün! Son şans!",
    locale: "tr",
  });
  assert.ok(findings.some((finding) => finding.kind === "extra-fee"));
  assert.ok(findings.some((finding) => finding.kind === "persuasive"));
  assert.ok(findings.some((finding) => finding.kind === "urgency"));
  assert.ok(
    findings.every(
      (finding) =>
        /[çğıöşü]/i.test(finding.recommendation) || finding.recommendation.includes("onay"),
    ),
  );
});
