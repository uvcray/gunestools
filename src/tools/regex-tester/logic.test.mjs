import test from "node:test";
import assert from "node:assert/strict";
import { matchRegex } from "./logic.ts";

test("adds the global flag and returns match indexes and capture groups", () => {
  assert.deepEqual(matchRegex("(\\w+)", "i", "one two"), [
    { match: "one", index: 0, groups: ["one"] },
    { match: "two", index: 4, groups: ["two"] },
  ]);
});

test("rejects invalid expressions and caps the number of matches", () => {
  assert.throws(() => matchRegex("(", "g", "text"));
  assert.equal(matchRegex("x", "g", "x ".repeat(600)).length, 500);
});
