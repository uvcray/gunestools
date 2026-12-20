import test from "node:test";
import assert from "node:assert/strict";
import { wrapTextToWidth } from "./logic.ts";

test("wraps words at the measured width without losing content", () => {
  const lines = wrapTextToWidth("one two three four", 7, (value) => value.length);

  assert.deepEqual(lines, ["one two", "three", "four"]);
});

test("keeps a single word intact even when it exceeds the width", () => {
  assert.deepEqual(
    wrapTextToWidth("extraordinary", 4, (value) => value.length),
    ["extraordinary"],
  );
});

test("returns no lines for an empty paragraph", () => {
  assert.deepEqual(
    wrapTextToWidth("", 80, (value) => value.length),
    [],
  );
});

test("preserves paragraph boundaries by wrapping each input line separately", () => {
  assert.deepEqual(
    wrapTextToWidth("alpha   beta", 5, (value) => value.length),
    ["alpha", "beta"],
  );
});
