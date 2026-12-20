import test from "node:test";
import assert from "node:assert/strict";
import { heightForWidth, widthForHeight } from "./logic.ts";

test("derives height from width while preserving the source ratio", () => {
  assert.equal(heightForWidth(800, 1600, 900), 450);
  assert.equal(heightForWidth(333, 1000, 700), 233);
});

test("derives width from height while preserving the source ratio", () => {
  assert.equal(widthForHeight(450, 1600, 900), 800);
  assert.equal(widthForHeight(333, 700, 1000), 233);
});

test("keeps derived dimensions at least one pixel", () => {
  assert.equal(heightForWidth(1, 1000, 1), 1);
  assert.equal(widthForHeight(1, 1, 1000), 1);
});
