import test from "node:test";
import assert from "node:assert/strict";
import { formatJson } from "./logic.ts";

test("formats and minifies valid JSON", () => {
  assert.equal(
    formatJson('{"name":"Ada","active":true}'),
    '{\n  "name": "Ada",\n  "active": true\n}',
  );
  assert.equal(formatJson('{"name":"Ada","active":true}', false), '{"name":"Ada","active":true}');
});

test("rejects empty and invalid JSON", () => {
  assert.throws(() => formatJson(" "), /empty/);
  assert.throws(() => formatJson("{invalid}"));
});
