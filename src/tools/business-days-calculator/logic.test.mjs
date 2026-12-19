import test from "node:test";
import assert from "node:assert/strict";
import { businessDaysBetween } from "./logic.ts";

test("business days are inclusive, exclude weekends, and support reversed dates", () => {
  assert.deepEqual(businessDaysBetween("2024-05-06", "2024-05-12"), {
    businessDays: 5,
    calendarDays: 7,
  });
  assert.deepEqual(businessDaysBetween("2024-05-12", "2024-05-06"), {
    businessDays: 5,
    calendarDays: 7,
  });
  assert.deepEqual(businessDaysBetween("2024-05-11", "2024-05-12"), {
    businessDays: 0,
    calendarDays: 2,
  });
  assert.equal(businessDaysBetween("2024-02-30", "2024-03-01"), null);
});
