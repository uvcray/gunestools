import test from "node:test";
import assert from "node:assert/strict";
import { findBestImageEncoding } from "./logic.ts";

test("finds a JPEG encoding at or below the target size", async () => {
  const progress: number[] = [];
  const result = await findBestImageEncoding({
    targetBytes: 600,
    mime: "image/jpeg",
    encode: async (_scale, quality) => new Blob(["x".repeat(Math.round(quality * 1000))]),
    isCancelled: () => false,
    onProgress: (value) => progress.push(value),
  });

  assert.equal(result.status, "done");
  assert.ok(result.blob);
  assert.ok(result.blob.size <= 600);
  assert.equal(progress.length, 7);
  assert.ok(progress.every((value) => value <= 96));
});

test("reduces PNG dimensions until the target size is reached", async () => {
  const calls: Array<{ scale: number; quality: number; mime: string }> = [];
  const result = await findBestImageEncoding({
    targetBytes: 600,
    mime: "image/png",
    encode: async (scale, quality, mime) => {
      calls.push({ scale, quality, mime });
      return new Blob(["x".repeat(Math.ceil(scale * 1000))]);
    },
    isCancelled: () => false,
  });

  assert.equal(result.status, "done");
  assert.equal(result.blob?.size, 512);
  assert.deepEqual(
    calls.map(({ scale }) => scale),
    [1, 0.8, 0.6400000000000001, 0.5120000000000001],
  );
  assert.ok(calls.every(({ quality, mime }) => quality === 1 && mime === "image/png"));
});

test("returns the smallest fallback when the target cannot be reached", async () => {
  const calls: Array<{ scale: number; quality: number }> = [];
  const result = await findBestImageEncoding({
    targetBytes: 100,
    mime: "image/jpeg",
    encode: async (scale, quality) => {
      calls.push({ scale, quality });
      return new Blob(["x".repeat(900)]);
    },
    isCancelled: () => false,
  });

  assert.equal(result.status, "small");
  assert.equal(result.blob?.size, 900);
  assert.ok(calls.length > 7);
  assert.equal(calls.at(-1)?.quality, 0.3);
  assert.ok((calls.at(-1)?.scale ?? 1) > 0.08);
  assert.ok((calls.at(-1)?.scale ?? 1) < 0.11);
});

test("stops without encoding when cancellation is already requested", async () => {
  let calls = 0;
  const result = await findBestImageEncoding({
    targetBytes: 100,
    mime: "image/jpeg",
    encode: async () => {
      calls++;
      return new Blob(["image"]);
    },
    isCancelled: () => true,
  });

  assert.deepEqual(result, { blob: null, status: "cancelled" });
  assert.equal(calls, 0);
});
