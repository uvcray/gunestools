import test from "node:test";
import assert from "node:assert/strict";
import { countTextStats } from "./logic.ts";

test("counts words, Unicode characters, sentences and paragraphs", () => {
  assert.deepEqual(countTextStats("Merhaba dünya!\n\nHello world."), {
    words: 4,
    chars: 28,
    noSpaces: 24,
    sentences: 2,
    paragraphs: 2,
  });
  assert.deepEqual(countTextStats(""), {
    words: 0,
    chars: 0,
    noSpaces: 0,
    sentences: 0,
    paragraphs: 0,
  });
});
