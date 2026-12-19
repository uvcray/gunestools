import test from "node:test";
import assert from "node:assert/strict";
import { convertUrl } from "./logic.ts";

test("encodes and decodes URL components", () => {
  const encoded = convertUrl("Raykit araçları & tools", "encode");
  assert.equal(encoded, "Raykit%20ara%C3%A7lar%C4%B1%20%26%20tools");
  assert.equal(convertUrl(encoded, "decode"), "Raykit araçları & tools");
});

test("rejects empty and malformed URL input", () => {
  assert.throws(() => convertUrl("", "encode"), /empty/);
  assert.throws(() => convertUrl("%E0%A4%A", "decode"));
});
