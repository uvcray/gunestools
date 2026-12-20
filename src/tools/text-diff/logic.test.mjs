import test from "node:test";
import assert from "node:assert/strict";
import {
  diffLines,
  MAX_DIFF_LINES_PER_INPUT,
  MAX_DIFF_TOTAL_CHARS,
  validateDiffInput,
} from "./logic.ts";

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

test("validates total character and per-input line limits", () => {
  const halfLimit = "x".repeat(MAX_DIFF_TOTAL_CHARS / 2);
  assert.deepEqual(validateDiffInput(halfLimit, halfLimit), { ok: true });
  assert.deepEqual(validateDiffInput("x".repeat(MAX_DIFF_TOTAL_CHARS + 1), ""), {
    ok: false,
    reason: "too-many-characters",
  });

  const atLineLimit = Array.from({ length: MAX_DIFF_LINES_PER_INPUT }, (_, index) =>
    String(index),
  ).join("\n");
  const overLineLimit = atLineLimit + "\nextra";
  assert.deepEqual(validateDiffInput(atLineLimit, ""), { ok: true });
  assert.deepEqual(validateDiffInput(overLineLimit, ""), {
    ok: false,
    reason: "too-many-lines",
  });
});

test("uses fast paths for identical and empty-side inputs", () => {
  assert.deepEqual(diffLines("same\ntext", "same\ntext"), [
    { kind: "same", text: "same" },
    { kind: "same", text: "text" },
  ]);
  assert.deepEqual(diffLines("", "first\nsecond"), [
    { kind: "added", text: "first" },
    { kind: "added", text: "second" },
  ]);
  assert.deepEqual(diffLines("first\nsecond", ""), [
    { kind: "removed", text: "first" },
    { kind: "removed", text: "second" },
  ]);
});

test("processes the maximum allowed line count", () => {
  const left = Array.from({ length: MAX_DIFF_LINES_PER_INPUT }, (_, index) => "left-" + index).join(
    "\n",
  );
  const right = Array.from(
    { length: MAX_DIFF_LINES_PER_INPUT },
    (_, index) => "right-" + index,
  ).join("\n");
  assert.deepEqual(validateDiffInput(left, right), { ok: true });
  assert.equal(diffLines(left, right).length, MAX_DIFF_LINES_PER_INPUT * 2);
});
