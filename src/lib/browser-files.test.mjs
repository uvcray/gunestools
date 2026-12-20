import assert from "node:assert/strict";
import test from "node:test";
import { formatFileSize } from "./browser-files.ts";

test("formatFileSize formats kilobytes and megabytes", () => {
  assert.equal(formatFileSize(1024), "1.0 KB");
  assert.equal(formatFileSize(1536), "1.5 KB");
  assert.equal(formatFileSize(1024 * 1024), "1.00 MB");
  assert.equal(formatFileSize(2.5 * 1024 * 1024), "2.50 MB");
});

test("formatFileSize supports whole-kilobyte display", () => {
  assert.equal(formatFileSize(1536, { kilobyteDecimals: 0 }), "2 KB");
});

test("formatFileSize handles invalid and empty sizes", () => {
  assert.equal(formatFileSize(0), "0 KB");
  assert.equal(formatFileSize(-1), "0 KB");
  assert.equal(formatFileSize(Number.NaN), "0 KB");
  assert.equal(formatFileSize(Number.POSITIVE_INFINITY), "0 KB");
});
