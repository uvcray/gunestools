import test from "node:test";
import assert from "node:assert/strict";
import { convertByFactor, convertTemperature } from "./logic.ts";

test("unit conversions cover metric factors and temperature scales", () => {
  assert.equal(convertByFactor(1, 1000, 1), 1000);
  assert.equal(convertByFactor(1, 1, 1000), 0.001);
  assert.equal(convertTemperature(0, "°C", "°F"), 32);
  assert.equal(convertTemperature(32, "°F", "°C"), 0);
  assert.ok(Math.abs(convertTemperature(0, "°C", "K") - 273.15) < 1e-10);
});
