import test from "node:test";
import assert from "node:assert/strict";
import { calculateFinancialResults } from "./logic.ts";

test("percentage and discount calculations return the expected amounts", () => {
  assert.deepEqual(calculateFinancialResults("percentage", 200, 15, 1, "add"), [
    ["part", 30],
    ["share", 15],
  ]);
  assert.deepEqual(calculateFinancialResults("discount", 200, 15, 1, "add"), [
    ["savings", 30],
    ["final", 170],
  ]);
});

test("VAT can be added or extracted from a gross price", () => {
  assert.deepEqual(calculateFinancialResults("vat", 100, 20, 1, "add"), [
    ["vat", 20],
    ["total", 120],
  ]);
  assert.deepEqual(calculateFinancialResults("vat", 120, 20, 1, "extract"), [
    ["vat", 20],
    ["net", 100],
  ]);
});

test("tip calculations include total and per-person amounts", () => {
  const results = calculateFinancialResults("tip", 100, 10, 2, "add");
  assert.equal(results[0][0], "tip");
  assert.equal(results[0][1], 10);
  assert.equal(results[1][0], "total");
  assert.ok(Math.abs(results[1][1] - 110) < 1e-9);
  assert.equal(results[2][0], "perPerson");
  assert.ok(Math.abs(results[2][1] - 55) < 1e-9);
});
