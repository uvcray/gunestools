import test from "node:test";
import assert from "node:assert/strict";
import {
  buildWorksheetXml,
  buildXlsxEntries,
  clampThreshold,
  columnLetter,
  detectKeyColumn,
  levenshtein,
  mergeDatasets,
  normalizeText,
  similarityPercent,
} from "./logic.ts";

test("normalizeText handles Turkish casing and extra whitespace", () => {
  assert.equal(normalizeText("  ÜRÜN   ADI  "), "ürün adı");
  assert.equal(normalizeText("İSTANBUL   IŞIK"), "istanbul ışık");
  assert.equal(normalizeText(null), "");
});

test("levenshtein and similarityPercent compute expected scores", () => {
  assert.equal(levenshtein("", "abc"), 3);
  assert.equal(levenshtein("kalem", "kalem"), 0);
  assert.equal(levenshtein("ürün", "urun"), 2);
  assert.equal(similarityPercent("kırmızı elbise", "kırmızı elbise"), 100);
  assert.ok(similarityPercent("kırmızı elbise", "kirmizi elbise") > 78);
  assert.ok(similarityPercent("kırmızı elbise", "kirmizi elbise") < 79);
});

test("clampThreshold keeps values within 50-100", () => {
  assert.equal(clampThreshold(20), 50);
  assert.equal(clampThreshold(140), 100);
  assert.equal(clampThreshold(85.4), 85);
  assert.equal(clampThreshold(Number.NaN), 90);
});

test("detectKeyColumn prefers Ürün Adı, then Product Name, then shared header", () => {
  assert.equal(detectKeyColumn(["Kod", "Ürün Adı", "Fiyat"]), "Ürün Adı");
  assert.equal(detectKeyColumn(["SKU", "Product Name", "Price"]), "Product Name");
  assert.equal(detectKeyColumn(["ID", "Marka", "Tutar"], ["Marka", "Not"]), "Marka");
  assert.equal(detectKeyColumn(["A", "B"]), "A");
  assert.equal(detectKeyColumn([]), "");
});

test("mergeDatasets fuzzy-matches rows and joins multiple notes with pipes", async () => {
  const primary = {
    headers: ["Ürün Adı", "Satış"],
    rows: [
      ["Kırmızı Pamuklu Tişört", "120"],
      ["Mavi Kot Pantolon", "45"],
    ],
  };
  const secondary = {
    headers: ["Ürün Adı", "Not"],
    rows: [
      ["kırmızı pamuklu tisort", "Hızlı tükeniyor"],
      ["Kırmızı Pamuklu Tişört", "Yaz kampanyası"],
      ["Siyah Deri Ceket", "Kış sezonu"],
    ],
  };

  const result = await mergeDatasets(primary, secondary, {
    primaryKeyColumn: "Ürün Adı",
    secondaryKeyColumn: "Ürün Adı",
    thresholdPct: 90,
  });

  assert.deepEqual(result.headers, [
    "Ürün Adı",
    "Satış",
    "NOT_Not",
    "EŞLEŞEN_ÜRÜN_ADLARI",
    "EŞLEŞME_YÜZDESİ",
  ]);
  assert.equal(result.summary.totalPrimaryRows, 2);
  assert.equal(result.summary.matchedCount, 1);
  assert.equal(result.summary.unmatchedCount, 1);
  assert.equal(result.rows[0][2], "Hızlı tükeniyor | Yaz kampanyası");
  assert.equal(result.rows[0][3], "kırmızı pamuklu tisort, Kırmızı Pamuklu Tişört");
  assert.equal(result.rows[0][4], "100%");
  assert.equal(result.rows[1][2], "");
  assert.equal(result.rows[1][3], "YOK");
  assert.equal(result.rows[1][4], "");
});

test("columnLetter converts indices to Excel column letters", () => {
  assert.equal(columnLetter(0), "A");
  assert.equal(columnLetter(25), "Z");
  assert.equal(columnLetter(26), "AA");
  assert.equal(columnLetter(27), "AB");
});

test("buildWorksheetXml and buildXlsxEntries escape XML special characters", () => {
  const xml = buildWorksheetXml(["Ürün Adı", "Not"], [["A & B <1>", " x "]]);
  assert.ok(xml.includes("A &amp; B &lt;1&gt;"));
  assert.ok(xml.includes('xml:space="preserve"'));

  const entries = buildXlsxEntries(["Ürün Adı"], [["Deneme"]], "Sonuç");
  assert.ok(entries["[Content_Types].xml"]);
  assert.ok(entries["xl/workbook.xml"].includes('name="Sonuç"'));
  assert.ok(entries["xl/worksheets/sheet1.xml"].includes("Deneme"));
});
