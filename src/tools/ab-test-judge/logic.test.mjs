import test from "node:test";
import assert from "node:assert/strict";
import { judgeAbTest } from "./logic.ts";
test("calculates z-test, confidence interval and sample size", () => {
  const r = judgeAbTest({
    control: { visitors: 10000, conversions: 1000 },
    treatment: { visitors: 10000, conversions: 1150 },
    plannedControlShare: 0.5,
  });
  assert.ok(r.pValue < 0.05);
  assert.ok(r.confidenceInterval[0] > 0);
  assert.ok(r.requiredControl > 0);
  assert.equal(r.srmDetected, false);
});
test("SRM p < .001 prevents a winner", () => {
  const r = judgeAbTest({
    control: { visitors: 9000, conversions: 900 },
    treatment: { visitors: 11000, conversions: 1100 },
    plannedControlShare: 0.5,
  });
  assert.equal(r.srmDetected, true);
});
test("early look and descriptive revenue per visitor", () => {
  const r = judgeAbTest({
    control: { visitors: 100, conversions: 10, revenue: 1200 },
    treatment: { visitors: 100, conversions: 12, revenue: 1500 },
    plannedControlShare: 0.5,
  });
  assert.equal(r.earlyLook, true);
  assert.equal(r.controlRevenuePerVisitor, 12);
  assert.equal(r.treatmentRevenuePerVisitor, 15);
});
test("zero baseline returns no relative lift or sample size", () => {
  const r = judgeAbTest({
    control: { visitors: 100, conversions: 0 },
    treatment: { visitors: 100, conversions: 2 },
    plannedControlShare: 0.5,
  });
  assert.equal(r.relativeLift, null);
  assert.equal(r.requiredControl, null);
});
test("rejects invalid counts, allocation and revenue", () => {
  assert.throws(() =>
    judgeAbTest({
      control: { visitors: 0, conversions: 0 },
      treatment: { visitors: 10, conversions: 1 },
      plannedControlShare: 0.5,
    }),
  );
  assert.throws(() =>
    judgeAbTest({
      control: { visitors: 10, conversions: 11 },
      treatment: { visitors: 10, conversions: 1 },
      plannedControlShare: 0.5,
    }),
  );
  assert.throws(() =>
    judgeAbTest({
      control: { visitors: 10, conversions: 1, revenue: -1 },
      treatment: { visitors: 10, conversions: 1 },
      plannedControlShare: 0.5,
    }),
  );
  assert.throws(() =>
    judgeAbTest({
      control: { visitors: 10, conversions: 1 },
      treatment: { visitors: 10, conversions: 1 },
      plannedControlShare: 1,
    }),
  );
});
