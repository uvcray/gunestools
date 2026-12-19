import test from "node:test";
import assert from "node:assert/strict";
import { parseUnixTimestamp } from "./logic.ts";

test("normalizes seconds and milliseconds to the same instant", () => {
  assert.deepEqual(parseUnixTimestamp("1700000000"), {
    milliseconds: 1700000000000,
    seconds: 1700000000,
    iso: "2023-11-14T22:13:20.000Z",
  });
  assert.deepEqual(parseUnixTimestamp("1700000000000"), {
    milliseconds: 1700000000000,
    seconds: 1700000000,
    iso: "2023-11-14T22:13:20.000Z",
  });
});

test("rejects non-numeric and out-of-range timestamps", () => {
  assert.throws(() => parseUnixTimestamp("not-a-number"), /invalid-timestamp/);
  assert.throws(() => parseUnixTimestamp("1e100"), /invalid-timestamp/);
});
