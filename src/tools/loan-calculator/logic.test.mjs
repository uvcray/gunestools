import test from "node:test";
import assert from "node:assert/strict";
import { loanResult } from "./logic.ts";

test("loan formula handles zero and positive monthly rates", () => {
  assert.deepEqual(loanResult(1200, 0, 12), {
    monthlyPayment: 100,
    totalPayment: 1200,
    totalInterest: 0,
  });
  const result = loanResult(100_000, 2, 12);
  assert.ok(result.monthlyPayment > 0);
  assert.ok(result.totalPayment > 100_000);
  assert.ok(Math.abs(result.totalPayment - result.monthlyPayment * 12) < 1e-8);
});
