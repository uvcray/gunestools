import test from "node:test";
import assert from "node:assert/strict";
import {
  FILE_LIMITS,
  validateFileCount,
  validateFileSize,
  validatePdfMetadata,
  hasPdfSignature,
  hasCommonImageSignature,
  validatePdfPageCount,
  validateImageDimensions,
  validateZipMetadata,
} from "./file-validation.ts";

const file = (name, size, type = "application/pdf") => ({ name, size, type });

test("PDF metadata enforces non-empty size and PDF type", () => {
  assert.deepEqual(validatePdfMetadata(file("sample.pdf", 1024)), { ok: true });
  assert.equal(validatePdfMetadata(file("sample.pdf", 0)).reason, "too-large");
  assert.equal(validatePdfMetadata(file("sample.txt", 1024, "text/plain")).reason, "invalid-type");
  assert.equal(
    validatePdfMetadata(file("large.pdf", FILE_LIMITS.pdfBytes + 1)).reason,
    "too-large",
  );
});

test("file collections enforce count and aggregate size limits", () => {
  assert.deepEqual(validateFileCount([file("a.pdf", 100)]), { ok: true });
  assert.equal(validateFileCount([]).reason, "empty");
  assert.equal(
    validateFileCount(Array.from({ length: 21 }, (_, i) => file(i + ".pdf", 100))).reason,
    "too-many",
  );
  assert.equal(validateFileCount([file("a.pdf", FILE_LIMITS.totalBytes + 1)]).reason, "too-large");
  assert.deepEqual(
    validateFileCount([
      file("large-image.bin", FILE_LIMITS.pdfBytes + 1, "application/octet-stream"),
    ]),
    { ok: true },
  );
});

test("PDF signature is checked from the initial file bytes", async () => {
  assert.equal(await hasPdfSignature(new Blob(["%PDF-1.7\\nbody"])), true);
  assert.equal(await hasPdfSignature(new Blob(["not a PDF"])), false);
});

test("common image formats are checked by file signature", async () => {
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.equal(await hasCommonImageSignature(new Blob([png])), true);
  assert.equal(await hasCommonImageSignature(new Blob(["not an image"])), false);
});

test("PDF page counts reject empty, invalid and excessive documents", () => {
  assert.deepEqual(validatePdfPageCount(1), { ok: true });
  assert.equal(validatePdfPageCount(0).reason, "empty");
  assert.equal(validatePdfPageCount(501).reason, "too-many-pages");
});

test("image dimensions enforce a 40 megapixel ceiling", () => {
  assert.deepEqual(validateImageDimensions(4000, 4000), { ok: true });
  assert.equal(validateImageDimensions(10000, 5000).reason, "too-many-pixels");
  assert.equal(validateImageDimensions(0, 10).reason, "invalid-type");
});

test("ZIP metadata limits compressed bytes, entries and expanded bytes", () => {
  assert.deepEqual(validateZipMetadata({ size: 1024 }, 10, 1024), { ok: true });
  assert.equal(validateZipMetadata({ size: FILE_LIMITS.zipBytes + 1 }, 1, 1).reason, "too-large");
  assert.equal(validateZipMetadata({ size: 1024 }, 101, 1).reason, "too-many");
  assert.equal(
    validateZipMetadata({ size: 1024 }, 1, FILE_LIMITS.zipExpandedBytes + 1).reason,
    "too-large",
  );
});

test("file collection validation rejects zero-byte files and excessive aggregate size", () => {
  assert.equal(validateFileCount([file("empty.pdf", 0)]).reason, "too-large");
  assert.equal(
    validateFileCount([file("a.pdf", 60 * 1024 * 1024), file("b.pdf", 50 * 1024 * 1024)]).reason,
    "too-large",
  );
  assert.deepEqual(
    validateFileCount([file("a.pdf", 50 * 1024 * 1024), file("b.pdf", 40 * 1024 * 1024)]),
    { ok: true },
  );
});

test("image signature validation recognizes JPEG, GIF, WebP, BMP and TIFF headers", async () => {
  const samples = [
    [0xff, 0xd8, 0xff, 0x00],
    [...Buffer.from("GIF89a")],
    [...Buffer.from("RIFF"), 0x00, 0x00, 0x00, 0x00, ...Buffer.from("WEBP")],
    [...Buffer.from("BM")],
    [0x49, 0x49, 0x2a, 0x00],
    [0x4d, 0x4d, 0x00, 0x2a],
  ];
  for (const bytes of samples)
    assert.equal(await hasCommonImageSignature(new Blob([new Uint8Array(bytes)])), true);
});

test("image dimension validation rejects unsafe integer and zero dimensions", () => {
  assert.equal(validateImageDimensions(Number.MAX_SAFE_INTEGER + 1, 1).reason, "invalid-type");
  assert.equal(validateImageDimensions(100, 0).reason, "invalid-type");
  assert.deepEqual(validateImageDimensions(8000, 5000), { ok: true });
});

test("ZIP validation rejects negative and non-integer metadata", () => {
  assert.equal(validateZipMetadata({ size: 100 }, -1, 100).reason, "too-many");
  assert.equal(validateZipMetadata({ size: 100 }, 1, -1).reason, "too-large");
  assert.equal(validateZipMetadata({ size: 100 }, 1.5, 100).reason, "too-many");
});

test("validateFileSize enforces positive per-file byte limits", () => {
  assert.deepEqual(validateFileSize(file("small.txt", 1024), 2048), { ok: true });
  assert.deepEqual(validateFileSize(file("limit.txt", 2048), 2048), { ok: true });
  assert.equal(validateFileSize(file("empty.txt", 0), 2048).reason, "too-large");
  assert.equal(validateFileSize(file("large.txt", 2049), 2048).reason, "too-large");
  assert.equal(validateFileSize(file("fractional.txt", 1.5), 2048).reason, "too-large");
  assert.equal(validateFileSize(file("small.txt", 1024), 0).reason, "invalid-type");
  assert.equal(validateFileSize(file("small.txt", 1024), 1.5).reason, "invalid-type");
});
