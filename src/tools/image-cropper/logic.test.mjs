import test from "node:test";
import assert from "node:assert/strict";
import { normalizeCropRectangle } from "./logic.ts";

test("keeps an in-bounds crop rectangle unchanged", () => {
  assert.deepEqual(normalizeCropRectangle({ x: 10, y: 20, w: 100, h: 80 }, 400, 300), {
    x: 10,
    y: 20,
    w: 100,
    h: 80,
  });
});

test("clamps crop origin and dimensions to image bounds", () => {
  assert.deepEqual(normalizeCropRectangle({ x: -10, y: 280, w: 500, h: 80 }, 400, 300), {
    x: 0,
    y: 280,
    w: 400,
    h: 20,
  });
});

test("keeps crop width and height at least one pixel", () => {
  assert.deepEqual(normalizeCropRectangle({ x: 399, y: 299, w: 0, h: -4 }, 400, 300), {
    x: 399,
    y: 299,
    w: 1,
    h: 1,
  });
});

test("rounds crop values to integer pixels", () => {
  assert.deepEqual(normalizeCropRectangle({ x: 1.6, y: 2.2, w: 10.4, h: 8.8 }, 100, 100), {
    x: 2,
    y: 2,
    w: 10,
    h: 9,
  });
});
