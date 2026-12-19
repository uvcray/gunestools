import test from "node:test";
import assert from "node:assert/strict";
import { diffLines } from "./logic.ts";

test("keeps unchanged lines after a leading insertion", () => {
  assert.deepEqual(diffLines("one\ntwo\nthree", "zero\none\ntwo\nthree"), [
    { kind: "added", text: "zero" },
    { kind: "same", text: "one" },
    { kind: "same", text: "two" },
    { kind: "same", text: "three" },
  ]);
});

test("aligns unchanged lines after deletion and replacement", () => {
  assert.deepEqual(diffLines("one\ntwo\nthree", "one\nthree"), [
    { kind: "same", text: "one" },
    { kind: "removed", text: "two" },
    { kind: "same", text: "three" },
  ]);
  assert.deepEqual(diffLines("one\ntwo", "one\nnew"), [
    { kind: "same", text: "one" },
    { kind: "removed", text: "two" },
    { kind: "added", text: "new" },
  ]);
});

test("handles empty and identical text", () => {
  assert.deepEqual(diffLines("", ""), []);
  assert.deepEqual(diffLines("", "new"), [{ kind: "added", text: "new" }]);
  assert.deepEqual(diffLines("old", ""), [{ kind: "removed", text: "old" }]);
  assert.deepEqual(diffLines("same\ntext", "same\ntext"), [
    { kind: "same", text: "same" },
    { kind: "same", text: "text" },
  ]);
});
