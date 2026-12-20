import { createHash } from "node:crypto";
import { expect, test } from "@playwright/test";
import { PDFDocument } from "pdf-lib";
import { writePsd } from "ag-psd";

test("[perf] Text Diff large-input responsiveness", async ({ page }, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium",
    "Performance benchmark runs on desktop Chromium only",
  );
  await page.goto("/tr/tools/text-diff");
  const left = Array.from({ length: 450 }, (_, i) => `row-${i}: ${"alpha".repeat(42)}`).join("\n");
  const right = left
    .replace("row-225:", "row-225-updated:")
    .replace("row-300:", "row-300-updated:");
  await page.evaluate(() => {
    const state = window as Window & { __ticks?: number; __timer?: number };
    state.__ticks = 0;
    state.__timer = window.setInterval(() => state.__ticks!++, 10);
  });
  const heapBeforeBytes = await page.evaluate(() => {
    const memory = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
    return memory?.usedJSHeapSize ?? null;
  });
  const started = Date.now();
  const inputs = page.locator("textarea.tool-textarea");
  await inputs.nth(0).fill(left);
  await inputs.nth(1).fill(right);
  await expect(page.locator(".diff-result")).toContainText("updated", { timeout: 30_000 });
  const elapsedMs = Date.now() - started;
  const heapAfterBytes = await page.evaluate(() => {
    const memory = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
    return memory?.usedJSHeapSize ?? null;
  });
  const ticks = await page.evaluate(() => {
    const state = window as Window & { __ticks?: number; __timer?: number };
    clearInterval(state.__timer);
    return state.__ticks ?? 0;
  });
  console.log(
    JSON.stringify({
      benchmark: "text-diff",
      chars: left.length + right.length,
      elapsedMs,
      heartbeatTicks: ticks,
      mainHeapDeltaBytes:
        heapBeforeBytes !== null && heapAfterBytes !== null
          ? heapAfterBytes - heapBeforeBytes
          : null,
    }),
  );
  expect(ticks).toBeGreaterThan(0);
});

test("[perf] Image Compressor large-image worker processing", async ({ page }, testInfo) => {
  test.setTimeout(90_000);
  test.skip(
    testInfo.project.name !== "chromium",
    "Performance benchmark runs on desktop Chromium only",
  );
  const png = await page.evaluate(async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 2400;
    canvas.height = 2400;
    const context = canvas.getContext("2d")!;
    const gradient = context.createLinearGradient(0, 0, 2400, 2400);
    gradient.addColorStop(0, "#174b8a");
    gradient.addColorStop(0.5, "#d9a441");
    gradient.addColorStop(1, "#6b327e");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 2400, 2400);
    const blob = await new Promise<Blob>((resolve) =>
      canvas.toBlob((value) => resolve(value!), "image/png"),
    );
    return Array.from(new Uint8Array(await blob.arrayBuffer()));
  });
  await page.goto("/tr/images/image-compressor");
  await page
    .locator('input[type="file"]')
    .setInputFiles({ name: "large-gradient.png", mimeType: "image/png", buffer: Buffer.from(png) });
  await page.getByRole("checkbox").check();
  const heapBeforeBytes = await page.evaluate(() => {
    const memory = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
    return memory?.usedJSHeapSize ?? null;
  });
  const started = Date.now();
  await page.getByRole("button", { name: "Sıkıştırmayı başlat" }).click();
  await expect(page.locator(".pdf-file-row").filter({ hasText: "Tamamlandı" })).toHaveCount(1, {
    timeout: 60_000,
  });
  const heapAfterBytes = await page.evaluate(() => {
    const memory = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
    return memory?.usedJSHeapSize ?? null;
  });
  console.log(
    JSON.stringify({
      benchmark: "image-compressor",
      width: 2400,
      height: 2400,
      inputBytes: png.length,
      elapsedMs: Date.now() - started,
      mainHeapDeltaBytes:
        heapBeforeBytes !== null && heapAfterBytes !== null
          ? heapAfterBytes - heapBeforeBytes
          : null,
    }),
  );
});

test("[perf] PDF worker merges two 40-page documents", async ({ page }, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium",
    "Performance benchmark runs on desktop Chromium only",
  );
  const makePdf = async (prefix: string) => {
    const document = await PDFDocument.create();
    for (let i = 0; i < 40; i++) document.addPage([595, 842]).drawText(`${prefix} page ${i + 1}`);
    return Buffer.from(await document.save());
  };
  const first = await makePdf("first");
  const second = await makePdf("second");
  await page.goto("/tr/pdf/pdf-merger");
  await page.locator('input[type="file"]').setInputFiles([
    { name: "large-a.pdf", mimeType: "application/pdf", buffer: first },
    { name: "large-b.pdf", mimeType: "application/pdf", buffer: second },
  ]);
  const heapBeforeBytes = await page.evaluate(() => {
    const memory = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
    return memory?.usedJSHeapSize ?? null;
  });
  const started = Date.now();
  await page.getByRole("button", { name: "Dosyaları işle" }).click();
  await expect(page.getByText("Sonucun hazır")).toBeVisible({ timeout: 60_000 });
  const heapAfterBytes = await page.evaluate(() => {
    const memory = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
    return memory?.usedJSHeapSize ?? null;
  });
  console.log(
    JSON.stringify({
      benchmark: "pdf-merge",
      pages: 80,
      inputBytes: first.length + second.length,
      elapsedMs: Date.now() - started,
      mainHeapDeltaBytes:
        heapBeforeBytes !== null && heapAfterBytes !== null
          ? heapAfterBytes - heapBeforeBytes
          : null,
    }),
  );
});

test("[perf] PDF Compressor large embedded image processing", async ({ page }, testInfo) => {
  test.setTimeout(90_000);
  test.skip(
    testInfo.project.name !== "chromium",
    "Performance benchmark runs on desktop Chromium only",
  );
  const png = await page.evaluate(async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 2400;
    canvas.height = 2400;
    const context = canvas.getContext("2d")!;
    const gradient = context.createLinearGradient(0, 0, 2400, 2400);
    gradient.addColorStop(0, "#174b8a");
    gradient.addColorStop(0.5, "#d9a441");
    gradient.addColorStop(1, "#6b327e");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 2400, 2400);
    const blob = await new Promise<Blob>((resolve) =>
      canvas.toBlob((value) => resolve(value!), "image/png"),
    );
    return Array.from(new Uint8Array(await blob.arrayBuffer()));
  });
  const document = await PDFDocument.create();
  const image = await document.embedPng(Buffer.from(png));
  for (let index = 0; index < 4; index++) {
    const pdfPage = document.addPage([595, 842]);
    pdfPage.drawImage(image, { x: 0, y: 0, width: 595, height: 595 });
  }
  const pdf = Buffer.from(await document.save());

  await page.goto("/tr/pdf/pdf-compressor");
  await page
    .locator('input[type="file"]')
    .setInputFiles({ name: "image-heavy.pdf", mimeType: "application/pdf", buffer: pdf });
  await page.evaluate(() => {
    const state = window as Window & { __ticks?: number; __timer?: number };
    state.__ticks = 0;
    state.__timer = window.setInterval(() => state.__ticks!++, 10);
  });
  const heapBeforeBytes = await page.evaluate(() => {
    const memory = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
    return memory?.usedJSHeapSize ?? null;
  });
  const started = Date.now();
  await page.getByRole("button", { name: "Küçült" }).click();
  await expect(page.locator(".pdf-status")).toContainText("görsel yeniden sıkıştırıldı", {
    timeout: 60_000,
  });
  const elapsedMs = Date.now() - started;
  const heapAfterBytes = await page.evaluate(() => {
    const memory = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
    return memory?.usedJSHeapSize ?? null;
  });
  const heartbeatTicks = await page.evaluate(() => {
    const state = window as Window & { __ticks?: number; __timer?: number };
    clearInterval(state.__timer);
    return state.__ticks ?? 0;
  });

  console.log(
    JSON.stringify({
      benchmark: "pdf-compressor",
      pages: 4,
      imageWidth: 2400,
      imageHeight: 2400,
      inputBytes: pdf.length,
      elapsedMs,
      heartbeatTicks,
      mainHeapDeltaBytes:
        heapBeforeBytes !== null && heapAfterBytes !== null
          ? heapAfterBytes - heapBeforeBytes
          : null,
    }),
  );
  expect(heartbeatTicks).toBeGreaterThan(0);
});

test("[perf] PSD Editor layered document parsing and preview", async ({ page }, testInfo) => {
  test.setTimeout(120_000);
  test.skip(
    testInfo.project.name !== "chromium",
    "Performance benchmark runs on desktop Chromium only",
  );

  const width = 1000;
  const height = 1000;
  const createPixels = (seed: number) => {
    const data = new Uint8ClampedArray(width * height * 4);
    for (let pixel = 0; pixel < width * height; pixel++) {
      const offset = pixel * 4;
      data[offset] = (pixel * 17 + seed * 31) % 256;
      data[offset + 1] = (pixel * 29 + seed * 47) % 256;
      data[offset + 2] = (pixel * 43 + seed * 61) % 256;
      data[offset + 3] = 255;
    }
    return { data, width, height };
  };
  const psd = writePsd({
    width,
    height,
    children: Array.from({ length: 4 }, (_, index) => ({
      name: `Benchmark Layer ${index + 1}`,
      top: 0,
      left: 0,
      bottom: height,
      right: width,
      imageData: createPixels(index + 1),
    })),
  });
  const input = Buffer.from(psd);

  await page.goto("/tr/images/psd-editor");
  await page.locator('input[type="file"]').setInputFiles({
    name: "layered-benchmark.psd",
    mimeType: "image/vnd.adobe.photoshop",
    buffer: input,
  });
  const heapBeforeBytes = await page.evaluate(() => {
    const memory = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
    return memory?.usedJSHeapSize ?? null;
  });
  await page.evaluate(() => {
    const state = window as Window & { __ticks?: number; __timer?: number };
    state.__ticks = 0;
    state.__timer = window.setInterval(() => state.__ticks!++, 10);
  });
  const started = Date.now();
  await expect(page.locator(".psd-editor-stage")).toBeVisible({ timeout: 60_000 });
  await expect(page.locator(".psd-layer-row")).toHaveCount(4, { timeout: 60_000 });
  const elapsedMs = Date.now() - started;
  const heapAfterBytes = await page.evaluate(() => {
    const memory = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
    return memory?.usedJSHeapSize ?? null;
  });
  const heartbeatTicks = await page.evaluate(() => {
    const state = window as Window & { __ticks?: number; __timer?: number };
    clearInterval(state.__timer);
    return state.__ticks ?? 0;
  });

  console.log(
    JSON.stringify({
      benchmark: "psd-editor",
      width,
      height,
      layers: 4,
      inputBytes: input.length,
      elapsedMs,
      heartbeatTicks,
      mainHeapDeltaBytes:
        heapBeforeBytes !== null && heapAfterBytes !== null
          ? heapAfterBytes - heapBeforeBytes
          : null,
    }),
  );
  expect(heartbeatTicks).toBeGreaterThan(0);
});

test("[perf] Image Resizer, Converter and Cropper large-image processing", async ({
  page,
}, testInfo) => {
  test.setTimeout(180_000);
  test.skip(
    testInfo.project.name !== "chromium",
    "Performance benchmark runs on desktop Chromium only",
  );

  const width = 1800;
  const height = 1800;
  const png = await page.evaluate(
    async ({ width, height }) => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d")!;
      const pixels = context.createImageData(width, height);
      let seed = 0x12345678;
      for (let index = 0; index < pixels.data.length; index += 4) {
        seed ^= seed << 13;
        seed ^= seed >>> 17;
        seed ^= seed << 5;
        pixels.data[index] = seed & 255;
        pixels.data[index + 1] = (seed >>> 8) & 255;
        pixels.data[index + 2] = (seed >>> 16) & 255;
        pixels.data[index + 3] = 255;
      }
      context.putImageData(pixels, 0, 0);
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(
          (value) => (value ? resolve(value) : reject(new Error("PNG generation failed"))),
          "image/png",
        ),
      );
      return Array.from(new Uint8Array(await blob.arrayBuffer()));
    },
    { width, height },
  );
  const input = Buffer.from(png);

  const scenarios = [
    {
      slug: "image-resizer",
      button: "Görseli işle",
      configure: async () => {
        await page.getByLabel("Genişlik (px)").fill("1200");
      },
      outputWidth: 1200,
      outputHeight: 1200,
    },
    {
      slug: "image-converter",
      button: "Görseli dönüştür",
      configure: async () => {},
      outputWidth: width,
      outputHeight: height,
    },
    {
      slug: "image-cropper",
      button: "Görseli işle",
      configure: async () => {
        await page.getByLabel("Kırpma genişliği").fill("1200");
        await page.getByLabel("Kırpma yüksekliği").fill("1200");
      },
      outputWidth: 1200,
      outputHeight: 1200,
    },
  ];

  for (const scenario of scenarios) {
    await page.goto(`/tr/images/${scenario.slug}`);
    await page.locator('input[type="file"]').setInputFiles({
      name: "benchmark-noise.png",
      mimeType: "image/png",
      buffer: input,
    });
    await expect(page.getByRole("status")).toContainText("Görselin hazır.", {
      timeout: 30_000,
    });
    await scenario.configure();

    await page.evaluate(() => {
      const state = window as Window & { __ticks?: number; __timer?: number };
      state.__ticks = 0;
      state.__timer = window.setInterval(() => state.__ticks!++, 10);
    });
    const heapBeforeBytes = await page.evaluate(() => {
      const memory = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
      return memory?.usedJSHeapSize ?? null;
    });
    const started = Date.now();
    await page.getByRole("button", { name: scenario.button }).click();
    const output = page.locator('.image-preview-grid img[alt="İşlenmiş sonuç"]');
    await expect(output).toBeVisible({ timeout: 60_000 });
    await expect(output).toHaveJSProperty("naturalWidth", scenario.outputWidth);
    await expect(output).toHaveJSProperty("naturalHeight", scenario.outputHeight);
    await expect(page.getByRole("status")).toContainText("Görselin hazır.", {
      timeout: 60_000,
    });
    const elapsedMs = Date.now() - started;
    const heapAfterBytes = await page.evaluate(() => {
      const memory = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
      return memory?.usedJSHeapSize ?? null;
    });
    const heartbeatTicks = await page.evaluate(() => {
      const state = window as Window & { __ticks?: number; __timer?: number };
      clearInterval(state.__timer);
      return state.__ticks ?? 0;
    });

    console.log(
      JSON.stringify({
        benchmark: scenario.slug,
        width,
        height,
        outputWidth: scenario.outputWidth,
        outputHeight: scenario.outputHeight,
        inputBytes: input.length,
        elapsedMs,
        heartbeatTicks,
        mainHeapDeltaBytes:
          heapBeforeBytes !== null && heapAfterBytes !== null
            ? heapAfterBytes - heapBeforeBytes
            : null,
      }),
    );
    expect(heartbeatTicks).toBeGreaterThan(0);
  }
});

test("[perf] Image Metadata Cleaner large-image decode and re-encode", async ({
  page,
}, testInfo) => {
  test.setTimeout(120_000);
  test.skip(
    testInfo.project.name !== "chromium",
    "Performance benchmark runs on desktop Chromium only",
  );

  const width = 1800;
  const height = 1800;
  const png = await page.evaluate(
    async ({ width, height }) => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d")!;
      const pixels = context.createImageData(width, height);
      let seed = 0x76543210;
      for (let index = 0; index < pixels.data.length; index += 4) {
        seed ^= seed << 13;
        seed ^= seed >>> 17;
        seed ^= seed << 5;
        pixels.data[index] = seed & 255;
        pixels.data[index + 1] = (seed >>> 8) & 255;
        pixels.data[index + 2] = (seed >>> 16) & 255;
        pixels.data[index + 3] = 255;
      }
      context.putImageData(pixels, 0, 0);
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(
          (value) => (value ? resolve(value) : reject(new Error("PNG generation failed"))),
          "image/png",
        ),
      );
      return Array.from(new Uint8Array(await blob.arrayBuffer()));
    },
    { width, height },
  );
  const input = Buffer.from(png);

  await page.goto("/tr/images/image-metadata-cleaner");
  await page.locator('input[type="file"]').setInputFiles({
    name: "metadata-benchmark.png",
    mimeType: "image/png",
    buffer: input,
  });
  await page.evaluate(() => {
    const state = window as Window & { __ticks?: number; __timer?: number };
    state.__ticks = 0;
    state.__timer = window.setInterval(() => state.__ticks!++, 10);
  });
  const heapBeforeBytes = await page.evaluate(() => {
    const memory = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
    return memory?.usedJSHeapSize ?? null;
  });
  const started = Date.now();
  await page.getByRole("button", { name: "Dönüştür ve temizle" }).click();
  await expect(page.getByRole("status")).toContainText("JPG oluşturuldu.", {
    timeout: 60_000,
  });
  const output = page.locator('img[alt="Cleaned JPG preview"]');
  await expect(output).toBeVisible({ timeout: 30_000 });
  await expect(output).toHaveJSProperty("naturalWidth", width);
  await expect(output).toHaveJSProperty("naturalHeight", height);
  const elapsedMs = Date.now() - started;
  const heapAfterBytes = await page.evaluate(() => {
    const memory = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
    return memory?.usedJSHeapSize ?? null;
  });
  const heartbeatTicks = await page.evaluate(() => {
    const state = window as Window & { __ticks?: number; __timer?: number };
    clearInterval(state.__timer);
    return state.__ticks ?? 0;
  });

  console.log(
    JSON.stringify({
      benchmark: "image-metadata-cleaner",
      width,
      height,
      inputBytes: input.length,
      elapsedMs,
      heartbeatTicks,
      mainHeapDeltaBytes:
        heapBeforeBytes !== null && heapAfterBytes !== null
          ? heapAfterBytes - heapBeforeBytes
          : null,
    }),
  );
  expect(heartbeatTicks).toBeGreaterThan(0);
});

test("[perf] HEIC to JPG conversion of a tiled 12 MP image", async ({ page }, testInfo) => {
  test.setTimeout(120_000);
  test.skip(
    testInfo.project.name !== "chromium",
    "Performance benchmark runs on desktop Chromium only",
  );

  const response = await page.request.get(
    "https://heic.fyi/samples/grid-12mp-512px-tiles.heic",
  );
  expect(response.ok()).toBeTruthy();
  const input = await response.body();
  expect(createHash("sha256").update(input).digest("hex")).toBe(
    "ed14b6e639fc61ce19b933163579ea23f226aa2f0a78cb757753628bcee0e55e",
  );

  await page.goto("/tr/images/heic-to-jpg");
  await page.locator('input[type="file"]').setInputFiles({
    name: "grid-12mp-512px-tiles.HEIC",
    mimeType: "image/heic",
    buffer: input,
  });
  await page.evaluate(() => {
    const state = window as Window & { __ticks?: number; __timer?: number };
    state.__ticks = 0;
    state.__timer = window.setInterval(() => state.__ticks!++, 10);
  });
  const heapBeforeBytes = await page.evaluate(() => {
    const memory = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
    return memory?.usedJSHeapSize ?? null;
  });
  const started = Date.now();
  await page.getByRole("button", { name: "Dönüştür ve temizle" }).click();
  await expect(page.getByRole("status")).toContainText("JPG oluşturuldu.", {
    timeout: 60_000,
  });
  const output = page.locator('img[alt="Cleaned JPG preview"]');
  await expect(output).toBeVisible({ timeout: 30_000 });
  await expect(output).toHaveJSProperty("naturalWidth", 4032);
  await expect(output).toHaveJSProperty("naturalHeight", 3024);
  const elapsedMs = Date.now() - started;
  const heapAfterBytes = await page.evaluate(() => {
    const memory = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
    return memory?.usedJSHeapSize ?? null;
  });
  const heartbeatTicks = await page.evaluate(() => {
    const state = window as Window & { __ticks?: number; __timer?: number };
    clearInterval(state.__timer);
    return state.__ticks ?? 0;
  });

  console.log(
    JSON.stringify({
      benchmark: "heic-to-jpg",
      width: 4032,
      height: 3024,
      inputBytes: input.length,
      elapsedMs,
      heartbeatTicks,
      mainHeapDeltaBytes:
        heapBeforeBytes !== null && heapAfterBytes !== null
          ? heapAfterBytes - heapBeforeBytes
          : null,
    }),
  );
  expect(heartbeatTicks).toBeGreaterThan(0);
});
