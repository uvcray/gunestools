import test from "node:test";
import assert from "node:assert/strict";
import { dateDifference } from "./logic.ts";

test("date difference is absolute, leap-day aware, and rejects impossible dates", () => {
  assert.equal(dateDifference("2024-02-28", "2024-03-01"), 2);
  assert.equal(dateDifference("2024-03-01", "2024-02-28"), 2);
  assert.equal(dateDifference("2025-02-30", "2025-03-01"), null);
  assert.equal(dateDifference("", "2025-03-01"), null);
});
