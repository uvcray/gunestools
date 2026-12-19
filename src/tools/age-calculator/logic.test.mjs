import test from "node:test";
import assert from "node:assert/strict";
import { ageAt } from "./logic.ts";

test("age calculation handles birthdays and rejects future birth dates", () => {
  assert.deepEqual(ageAt("2000-06-15", "2025-06-14"), { years: 24, months: 11, days: 30 });
  assert.deepEqual(ageAt("2000-06-15", "2025-06-15"), { years: 25, months: 0, days: 0 });
  assert.deepEqual(ageAt("2024-01-31", "2024-03-01"), { years: 0, months: 1, days: 1 });
  assert.deepEqual(ageAt("2023-01-31", "2023-03-01"), { years: 0, months: 1, days: 1 });
  assert.deepEqual(ageAt("2024-01-31", "2024-02-29"), { years: 0, months: 1, days: 0 });
  assert.equal(ageAt("2026-01-01", "2025-12-31"), null);
  assert.equal(ageAt("2025-02-30", "2025-03-01"), null);
});
