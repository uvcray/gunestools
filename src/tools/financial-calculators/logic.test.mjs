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
  assert.deepEqual(calculateFinancialResults("tip", 100, 10, 2, "add"), [
    ["tip", 10],
    ["total", 110],
    ["perPerson", 55],
  ]);
});
