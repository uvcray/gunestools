import test from "node:test";
import assert from "node:assert/strict";
import { normalizePdfPageText } from "./logic.ts";

test("normalizes selectable PDF text and collapses whitespace", () => {
  const items = [
    { str: "  Hello" },
    { str: "world  " },
    { str: "\nfrom\tPDF" },
    { width: 10 },
    null,
    "not a text item",
  ];

  assert.equal(normalizePdfPageText(items), "Hello world from PDF");
});

test("ignores items without a string value", () => {
  assert.equal(normalizePdfPageText([{ str: 42 }, {}, { str: null }]), "");
});

test("returns an empty string for pages without selectable text", () => {
  assert.equal(normalizePdfPageText([]), "");
});
