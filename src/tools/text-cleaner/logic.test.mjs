import test from "node:test";
import assert from "node:assert/strict";
import { cleanText } from "./logic.ts";

test("applies selected text-cleaning operations in order", () => {
  assert.equal(
    cleanText("  one   two  \r\n\r\n one   two \u0007", {
      trim: true,
      collapseSpaces: true,
      removeBlankLines: true,
      removeDuplicateLines: true,
      removeInvisibleControlCharacters: true,
    }),
    "one two",
  );
});

test("preserves lines when optional cleaning operations are disabled", () => {
  assert.equal(
    cleanText("  one   two  \n\nsecond", {
      trim: false,
      collapseSpaces: false,
      removeBlankLines: false,
      removeDuplicateLines: false,
      removeInvisibleControlCharacters: false,
    }),
    "  one   two  \n\nsecond",
  );
});
