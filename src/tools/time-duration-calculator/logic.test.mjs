import test from "node:test";
import assert from "node:assert/strict";
import { timeDuration } from "./logic.ts";

test("time duration supports overnight periods and validates clock values", () => {
  assert.deepEqual(timeDuration("22:30", "01:15"), { hours: 2, minutes: 45 });
  assert.deepEqual(timeDuration("09:00", "17:00"), { hours: 8, minutes: 0 });
  assert.deepEqual(timeDuration("09:00", "09:00"), { hours: 0, minutes: 0 });
  assert.equal(timeDuration("24:00", "01:00"), null);
});
