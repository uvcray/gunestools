import test from "node:test";
import assert from "node:assert/strict";
import { decomposeCvrChange } from "./logic.ts";
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-12);

test("mix and performance effects reconcile to total CVR change", () => {
  const r = decomposeCvrChange(
    [
      { segment: "Organic", sessions: 1000, orders: 100 },
      { segment: "Paid", sessions: 500, orders: 25 },
    ],
    [
      { segment: "Organic", sessions: 600, orders: 66 },
      { segment: "Paid", sessions: 900, orders: 36 },
    ],
  );
  close(r.mixEffect + r.performanceEffect, r.change);
});

test("new segments use previous total CVR as baseline", () => {
  const r = decomposeCvrChange(
    [{ segment: "Organic", sessions: 100, orders: 10 }],
    [
      { segment: "Organic", sessions: 100, orders: 10 },
      { segment: "Social", sessions: 100, orders: 5 },
    ],
  );
  const added = r.rows.find((row) => row.segment === "Social");
  assert.ok(added);
  close(added.previousCvr, 0.1);
  close(added.mixEffect, 0);
  close(added.performanceEffect, -0.025);
  close(r.mixEffect + r.performanceEffect, r.change);
});

test("lost segments have zero performance effect", () => {
  const r = decomposeCvrChange(
    [
      { segment: "Organic", sessions: 100, orders: 10 },
      { segment: "Paid", sessions: 100, orders: 30 },
    ],
    [{ segment: "Organic", sessions: 100, orders: 10 }],
  );
  close(r.rows.find((row) => row.segment === "Paid").performanceEffect, 0);
  close(r.mixEffect + r.performanceEffect, r.change);
});

test("rejects empty periods, duplicate names, impossible order counts, and fractional counts", () => {
  assert.throws(() => decomposeCvrChange([], [{ segment: "A", sessions: 1, orders: 1 }]));
  assert.throws(() =>
    decomposeCvrChange(
      [
        { segment: "A", sessions: 10, orders: 2 },
        { segment: "a", sessions: 4, orders: 1 },
      ],
      [{ segment: "A", sessions: 10, orders: 2 }],
    ),
  );
  assert.throws(() =>
    decomposeCvrChange(
      [{ segment: "A", sessions: 10, orders: 11 }],
      [{ segment: "A", sessions: 10, orders: 2 }],
    ),
  );
  assert.throws(() =>
    decomposeCvrChange(
      [{ segment: "A", sessions: 10.5, orders: 2 }],
      [{ segment: "A", sessions: 10, orders: 2 }],
    ),
  );
  assert.throws(() =>
    decomposeCvrChange(
      [{ segment: "A", sessions: 10, orders: 2.5 }],
      [{ segment: "A", sessions: 10, orders: 2 }],
    ),
  );
});

test("reconciles segment names case-insensitively across periods", () => {
  const r = decomposeCvrChange(
    [
      { segment: "Organic", sessions: 1000, orders: 100 },
      { segment: "Paid", sessions: 500, orders: 25 },
    ],
    [
      { segment: "organic", sessions: 600, orders: 66 },
      { segment: "Paid", sessions: 900, orders: 36 },
    ],
  );
  assert.equal(r.rows.length, 2);
  close(r.mixEffect + r.performanceEffect, r.change);
});
