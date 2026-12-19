import test from "node:test";
import assert from "node:assert/strict";
import { generateUuids } from "./logic.ts";

test("generates valid UUID v4 identifiers and clamps the count", () => {
  const values = generateUuids(3);
  assert.equal(values.length, 3);
  assert.equal(new Set(values).size, 3);
  for (const value of values) {
    assert.match(value, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  }
  assert.equal(generateUuids(0).length, 1);
});
