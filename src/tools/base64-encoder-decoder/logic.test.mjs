import test from "node:test";
import assert from "node:assert/strict";
import { convertBase64 } from "./logic.ts";

test("encodes and decodes UTF-8 text", () => {
  const encoded = convertBase64("Merhaba dünya 🌍", "encode");
  assert.equal(encoded, "TWVyaGFiYSBkw7xueWEg8J+MjQ==");
  assert.equal(convertBase64(encoded, "decode"), "Merhaba dünya 🌍");
});

test("rejects empty and invalid UTF-8 input", () => {
  assert.throws(() => convertBase64("", "encode"), /empty/);
  assert.throws(() => convertBase64("/w==", "decode"));
});
