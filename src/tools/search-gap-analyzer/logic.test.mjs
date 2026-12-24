import test from "node:test";
import assert from "node:assert/strict";
import { analyzeSearchGaps, normalizeSearchTerm, parseSearchGapRows } from "./logic.ts";

test("normalizes Turkish search terms consistently", () => {
  assert.equal(normalizeSearchTerm("İŞİM ŞÖYLE ÇALIŞIYOR"), "isim soyle calisiyor");
});

test("parses pipe and tab separated search metrics", () => {
  assert.deepEqual(parseSearchGapRows("kirmizi elbise | 20 | 0 | 0\n\nspor ayakkabi\t12\t4\t2"), [
    { term: "kirmizi elbise", searches: 20, results: 0, clicks: 0 },
    { term: "spor ayakkabi", searches: 12, results: 4, clicks: 2 },
  ]);
});

test("rejects malformed rows and inconsistent counts", () => {
  assert.throws(() => parseSearchGapRows("shoe|10|3"), /must contain/);
  assert.throws(() => parseSearchGapRows("shoe|10|3|11"), /inconsistent/);
});

test("suggests a catalog match for a likely typo but leaves it unconfirmed", () => {
  const [finding] = analyzeSearchGaps(
    [{ term: "spor ayakabi", searches: 14, results: 0, clicks: 0 }],
    ["Spor ayakkabı", "Kırmızı elbise"],
  );
  assert.equal(finding.classification, "possible-typo");
  assert.equal(finding.suggestedMatch, "Spor ayakkabı");
});

test("identifies synonym gaps and catalog gaps only when a catalog is supplied", () => {
  const row = [{ term: "koşu", searches: 10, results: 0, clicks: 0 }];
  assert.equal(analyzeSearchGaps(row)[0].classification, null);
  assert.equal(analyzeSearchGaps(row, ["Koşu ayakkabı"])[0].classification, "synonym-gap");
  assert.equal(
    analyzeSearchGaps([{ ...row[0], term: "uzay teleskobu" }], ["Kırmızı elbise"])[0]
      .classification,
    "not-in-catalog",
  );
});

test("flags results with no clicks", () => {
  const [finding] = analyzeSearchGaps([
    { term: "masa lambası", searches: 9, results: 6, clicks: 0 },
  ]);
  assert.equal(finding.classification, "no-click");
});

test("flags exact catalog matches with zero results as index gaps", () => {
  const [finding] = analyzeSearchGaps(
    [{ term: "kirmizi elbise", searches: 10, results: 0, clicks: 0 }],
    ["Kırmızı elbise"],
  );
  assert.equal(finding.classification, "index-gap");
  assert.equal(finding.suggestedMatch, "Kırmızı elbise");
});

test("does not flag healthy clicked queries as typos and covers mid-similarity zero-result terms", () => {
  const [healthy, mid] = analyzeSearchGaps(
    [
      { term: "masa lamba", searches: 10, results: 5, clicks: 4 },
      { term: "kirmiz xyz", searches: 10, results: 0, clicks: 0 },
    ],
    ["Masa lambası", "Kırmızı elbise"],
  );
  assert.equal(healthy.classification, null);
  assert.equal(healthy.suggestedMatch, null);
  assert.equal(mid.classification, "not-in-catalog");
});
