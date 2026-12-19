import test from "node:test";
import assert from "node:assert/strict";
import { convertCase } from "./logic.ts";

test("converts case with locale-aware Turkish casing", () => {
  assert.equal(convertCase("istanbul izmir", "upper", "tr"), "İSTANBUL İZMİR");
  assert.equal(convertCase("İSTANBUL", "lower", "tr"), "istanbul");
  assert.equal(convertCase("hello world", "title", "en"), "Hello World");
  assert.equal(convertCase("hello. world", "sentence", "en"), "Hello. World");
});
