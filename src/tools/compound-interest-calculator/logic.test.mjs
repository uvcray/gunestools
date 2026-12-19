import test from "node:test";
import assert from "node:assert/strict";
import { compoundInterest } from "./logic.ts";

test("compound interest supports fractional periods and zero rate", () => {
  const monthly = compoundInterest(1000, 12, 0.5, "monthly");
  assert.ok(Math.abs(monthly.finalAmount - 1_000 * Math.pow(1.01, 6)) < 1e-9);
  assert.equal(compoundInterest(1000, 0, 5, "daily").finalAmount, 1000);
  assert.equal(compoundInterest(1000, 12, 0, "annual").interest, 0);
});
