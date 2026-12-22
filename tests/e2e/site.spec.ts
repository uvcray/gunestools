import { expect, test } from "@playwright/test";
import { PDFDocument } from "pdf-lib";
import JSZip from "jszip";

test("[core] localized home pages render with the correct document language", async ({ page }) => {
  for (const locale of ["tr", "en"]) {
    await page.goto("/" + locale + "/");
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.locator("h1").first()).toBeVisible();
  }
});

test("[core] header tools label and homepage autocomplete layout are clear in both locales", async ({
  page,
}) => {
  for (const [locale, label] of [
    ["tr", "Araçlar"],
    ["en", "Tools"],
  ]) {
    await page.goto("/" + locale + "/");
    await expect(page.locator(".nav-link-discover")).toHaveText(label);
  }

  await page.goto("/tr/");
  const search = page.getByRole("combobox", { name: "Ne yapmak istiyorsun?" });
  await search.fill("pdf");
  const results = page.locator(".search-results");
  const trust = page.locator(".gt2-hero-trust");
  await expect(results).toBeVisible();
  const resultsBox = await results.boundingBox();
  const trustBox = await trust.boundingBox();
  expect(resultsBox).not.toBeNull();
  expect(trustBox).not.toBeNull();
  expect(resultsBox!.y + resultsBox!.height).toBeLessThanOrEqual(trustBox!.y);
});

test("[text] text diff runs asynchronously and enforces input limits", async ({ page }) => {
  await page.goto("/tr/tools/text-diff");
  const inputs = page.locator("textarea.tool-textarea");
  await expect(inputs).toHaveCount(2);
  await inputs.nth(0).fill("one\ntwo");
  await inputs.nth(1).fill("one\nthree");
  await expect(page.locator(".diff-result")).toContainText("three");

  await inputs.nth(0).fill("x".repeat(200_001));
  await expect(page.getByRole("alert")).toContainText("200.000");
});

test("[core] primary tool categories are reachable", async ({ page }) => {
  for (const href of [
    "/tr/pdf",
    "/tr/tools/text",
    "/tr/calculators",
    "/tr/images",
    "/tr/developer",
  ]) {
    await page.goto(href);
    await expect(page.locator("h1").first()).toBeVisible();
  }
});

test("[core] tool detail pages expose localized metadata and structured data", async ({ page }) => {
  await page.goto("/tr/developer/qr-code-tools");
  await expect(page.locator("h1")).toContainText("QR Kod Araçları");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /QR kod/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /gunestools\.vercel\.app\/tr\/developer\/qr-code-tools/,
  );
  const structuredData = await page
    .locator('script[type="application/ld+json"]')
    .evaluate((element) => element.textContent || "");
  expect(structuredData).toContain("SoftwareApplication");
});

test("[core] production security headers are served and the page has no CSP violations", async ({
  page,
}) => {
  await page.addInitScript(() => {
    (window as Window & { __cspViolations?: string[] }).__cspViolations = [];
    window.addEventListener("securitypolicyviolation", (event) => {
      (window as Window & { __cspViolations?: string[] }).__cspViolations?.push(
        event.violatedDirective + ": " + event.blockedURI,
      );
    });
  });
  const response = await page.goto("/tr/");
  expect(response).not.toBeNull();
  const headers = response!.headers();
  expect(headers["content-security-policy"]).toContain("default-src 'self'");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  await page.waitForLoadState("networkidle");
  const violations = await page.evaluate(
    () => (window as Window & { __cspViolations?: string[] }).__cspViolations ?? [],
  );
  expect(violations, violations.join("\n")).toEqual([]);
});

test("[pdf] PDF text extractor previews selectable text and downloads TXT", async ({ page }) => {
  const source = await PDFDocument.create();
  source.addPage([300, 300]).drawText("Hello Raykit PDF extraction");
  const pdf = Buffer.from(await source.save());
  await page.goto("/tr/pdf/pdf-text-extractor");
  await page
    .locator('input[type="file"]')
    .setInputFiles({ name: "sample.pdf", mimeType: "application/pdf", buffer: pdf });
  await page.getByRole("button", { name: "Metni çıkar" }).click();
  await expect(page.locator(".result-text")).toBeVisible({ timeout: 30_000 });
  await expect(page.locator(".result-text")).toContainText("Hello Raykit PDF extraction");
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "TXT indir" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("sample.txt");
});

test("[pdf] PDF merger combines two generated PDFs into a two-page download", async ({ page }) => {
  const makePdf = async (label: string) => {
    const pdf = await PDFDocument.create();
    pdf.addPage([300, 300]).drawText(label);
    return Buffer.from(await pdf.save());
  };
  await page.goto("/tr/pdf/pdf-merger");
  await page.locator('input[type="file"]').setInputFiles([
    { name: "first.pdf", mimeType: "application/pdf", buffer: await makePdf("First page") },
    { name: "second.pdf", mimeType: "application/pdf", buffer: await makePdf("Second page") },
  ]);
  await page.getByRole("button", { name: "Dosyaları işle" }).click();
  await expect(page.getByText("Sonucun hazır")).toBeVisible({ timeout: 30_000 });
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Sonucu indir" }).click();
  const download = await downloadPromise;
  const stream = await download.createReadStream();
  expect(stream).not.toBeNull();
  const chunks: Buffer[] = [];
  for await (const chunk of stream!) chunks.push(Buffer.from(chunk));
  const merged = await PDFDocument.load(Buffer.concat(chunks));
  expect(merged.getPageCount()).toBe(2);
});

test("[developer] CSV to JSON converts data and downloads valid JSON", async ({ page }) => {
  await page.goto("/tr/developer/csv-json-converter");
  await page.getByRole("textbox", { name: "Girdi" }).fill("name,city\nAda,Istanbul");
  await page.getByRole("button", { name: "Dönüştür" }).click();
  await expect(page.locator(".csv-output")).toContainText('"name": "Ada"');
  await expect(page.locator(".csv-output")).toContainText('"city": "Istanbul"');
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "İndir" }).click();
  const download = await downloadPromise;
  const stream = await download.createReadStream();
  expect(stream).not.toBeNull();
  const chunks: Buffer[] = [];
  for await (const chunk of stream!) chunks.push(Buffer.from(chunk));
  const json = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  expect(json).toEqual([{ name: "Ada", city: "Istanbul" }]);
});

test("[developer] QR generation returns an image without leaving the browser", async ({ page }) => {
  await page.goto("/tr/developer/qr-code-tools");
  await page.getByRole("tab", { name: "Oluştur" }).click();
  await page.locator("textarea").fill("https://raykit.online");
  await page.locator(".qr-generator-panel button.primary-button").click();
  const preview = page.locator("img.qr-preview");
  await expect(preview).toBeVisible();
  await expect(preview).toHaveAttribute("src", /^data:image\/(svg\+xml|png)/);
});

test("[images] QR scanner explains unsupported BarcodeDetector browsers", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "BarcodeDetector", { configurable: true, value: undefined });
  });
  await page.goto("/tr/developer/qr-code-tools");
  await page.getByRole("tab", { name: "Oku" }).click();
  await page.getByRole("button", { name: "Kamerayı başlat" }).click();
  await expect(page.locator(".image-error")).toContainText("Bu tarayıcı QR okumayı desteklemiyor");
});

test("[core] calculator output reacts to input changes", async ({ page }) => {
  await page.goto("/tr/calculators/financial-calculators");
  const fields = page.locator('.calc-fields input[type="number"]');
  await fields.nth(0).fill("25");
  await fields.nth(1).fill("200");
  await expect(page.locator(".calc-output")).toContainText("50");
});

test("[mobile] mobile homepage has no horizontal document overflow", async ({ page }) => {
  await page.goto("/tr/");
  const dimensions = await page.evaluate(() => {
    const viewport = document.documentElement.clientWidth;
    const offenders = Array.from(document.querySelectorAll("body *"))
      .map((element) => {
        const rect = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return {
          tag: element.tagName.toLowerCase(),
          className: typeof element.className === "string" ? element.className : "",
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          width: Math.round(rect.width),
          position: style.position,
        };
      })
      .filter((element) => element.right > viewport + 1 || element.left < -1)
      .sort((a, b) => b.right - a.right)
      .slice(0, 20);
    return {
      viewport,
      content: document.documentElement.scrollWidth,
      offenders,
    };
  });
  expect(dimensions.content, JSON.stringify(dimensions.offenders)).toBeLessThanOrEqual(
    dimensions.viewport + 1,
  );
});

test("[developer] QR generation falls back to the main thread when Web Workers are unavailable", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "Worker", { configurable: true, value: undefined });
  });
  await page.goto("/tr/developer/qr-code-tools");
  await page.getByRole("tab", { name: "Oluştur" }).click();
  await page.locator("textarea").fill("fallback-check");
  await page.getByRole("button", { name: "Oluştur" }).click();
  await expect(page.locator("img.qr-preview")).toBeVisible();
});

test("[images] image compressor accepts dropped images and ZIP archives and produces downloads", async ({
  page,
}) => {
  const png = await page.evaluate(async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 2;
    canvas.height = 2;
    const context = canvas.getContext("2d")!;
    context.fillStyle = "#3366ff";
    context.fillRect(0, 0, 2, 2);
    const blob = await new Promise<Blob>((resolve) =>
      canvas.toBlob((value) => resolve(value!), "image/png"),
    );
    return Array.from(new Uint8Array(await blob.arrayBuffer()));
  });
  const archive = new JSZip();
  archive.file("tiny.png", png);
  const zip = await archive.generateAsync({ type: "nodebuffer" });

  await page.goto("/tr/images/image-compressor");
  const upload = page.locator(".workspace-card label.pdf-upload");
  await upload.evaluate((element, bytes) => {
    const transfer = new DataTransfer();
    transfer.items.add(new File([new Uint8Array(bytes)], "dropped.png", { type: "image/png" }));
    element.dispatchEvent(
      new DragEvent("dragenter", { bubbles: true, cancelable: true, dataTransfer: transfer }),
    );
    element.dispatchEvent(
      new DragEvent("dragover", { bubbles: true, cancelable: true, dataTransfer: transfer }),
    );
    element.dispatchEvent(
      new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: transfer }),
    );
  }, png);
  await expect(page.locator(".pdf-file-row")).toHaveCount(1);

  await page.locator('input[type="file"]').setInputFiles({
    name: "images.zip",
    mimeType: "application/zip",
    buffer: zip,
  });
  await expect(page.locator(".pdf-file-row")).toHaveCount(2);

  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Sıkıştırmayı başlat" }).click();
  await expect(page.locator(".pdf-file-row").filter({ hasText: "Tamamlandı" })).toHaveCount(2, {
    timeout: 30_000,
  });

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Tümünü ZIP indir" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("raykit-compressed-images.zip");
  const stream = await download.createReadStream();
  expect(stream).not.toBeNull();
  const chunks: Buffer[] = [];
  for await (const chunk of stream!) chunks.push(Buffer.from(chunk));
  const resultArchive = await JSZip.loadAsync(Buffer.concat(chunks));
  expect(Object.keys(resultArchive.files).some((name) => name.endsWith(".png"))).toBe(true);
});

test("[images] image compressor falls back when Web Workers are unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "Worker", { configurable: true, value: undefined });
  });
  const png = await page.evaluate(async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 2;
    canvas.height = 2;
    const context = canvas.getContext("2d")!;
    context.fillStyle = "#3366ff";
    context.fillRect(0, 0, 2, 2);
    const blob = await new Promise<Blob>((resolve) =>
      canvas.toBlob((value) => resolve(value!), "image/png"),
    );
    return Array.from(new Uint8Array(await blob.arrayBuffer()));
  });

  await page.goto("/tr/images/image-compressor");
  await page.locator('input[type="file"]').setInputFiles({
    name: "fallback.png",
    mimeType: "image/png",
    buffer: Buffer.from(png),
  });
  await expect(page.locator(".pdf-file-row")).toHaveCount(1);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Sıkıştırmayı başlat" }).click();
  await expect(page.locator(".pdf-file-row").filter({ hasText: "Tamamlandı" })).toHaveCount(1, {
    timeout: 30_000,
  });
});

test("[images] image compressor ignores unrelated files in ZIP archives", async ({ page }) => {
  await page.goto("/tr/images/image-compressor");
  const png = Buffer.from(
    await page.evaluate(async () => {
      const canvas = document.createElement("canvas");
      canvas.width = 2;
      canvas.height = 2;
      const context = canvas.getContext("2d")!;
      context.fillStyle = "#3366ff";
      context.fillRect(0, 0, 2, 2);
      const blob = await new Promise<Blob>((resolve) =>
        canvas.toBlob((value) => resolve(value!), "image/png"),
      );
      return Array.from(new Uint8Array(await blob.arrayBuffer()));
    }),
  );
  const archive = new JSZip();
  archive.file("images/valid.png", png);
  for (let index = 0; index < 125; index++)
    archive.file(`metadata/file-${index}.txt`, "not an image");
  const zip = await archive.generateAsync({ type: "nodebuffer" });

  await page.locator('input[type="file"]').setInputFiles({
    name: "mixed-content.zip",
    mimeType: "application/zip",
    buffer: zip,
  });
  await expect(page.locator(".pdf-file-row")).toHaveCount(1);
  await expect(page.locator(".image-error")).toHaveCount(0);
});

test("[images] image compressor converts GIF and BMP inputs to JPEG", async ({ page }) => {
  const bmp = Buffer.alloc(70);
  bmp.write("BM", 0);
  bmp.writeUInt32LE(70, 2);
  bmp.writeUInt32LE(54, 10);
  bmp.writeUInt32LE(40, 14);
  bmp.writeInt32LE(2, 18);
  bmp.writeInt32LE(2, 22);
  bmp.writeUInt16LE(1, 26);
  bmp.writeUInt16LE(24, 28);
  bmp.writeUInt32LE(16, 34);
  bmp.set([0x33, 0x66, 0x99, 0, 0x66, 0x99, 0xcc, 0, 0x99, 0xcc, 0x33, 0, 0xcc, 0x33, 0x66, 0], 54);
  const gif = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");

  await page.goto("/tr/images/image-compressor");
  await page.locator('input[type="file"]').setInputFiles([
    { name: "sample.gif", mimeType: "image/gif", buffer: gif },
    { name: "sample.bmp", mimeType: "image/bmp", buffer: bmp },
  ]);
  await expect(page.locator(".pdf-file-row")).toHaveCount(2);
  await page.getByRole("button", { name: "Sıkıştırmayı başlat" }).click();
  await expect(page.locator(".pdf-file-row").filter({ hasText: "Tamamlandı" })).toHaveCount(2, {
    timeout: 30_000,
  });

  for (const filename of ["sample.gif", "sample.bmp"]) {
    const row = page.locator(".pdf-file-row").filter({ hasText: filename });
    const downloadPromise = page.waitForEvent("download");
    await row.getByRole("button", { name: "İndir" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("sample.jpg");
  }
});

test("[core] dark theme is the initial browser preference", async ({ page }) => {
  await page.goto("/tr/");
  await expect.poll(() => page.locator("html").getAttribute("class")).toContain("dark");
});

test("[core] the tools directory searches the current grouped catalog", async ({ page }) => {
  await page.goto("/tr/tools");
  const cards = page.locator(".tool-directory-card");
  await expect(cards).toHaveCount(34);
  const search = page.getByRole("textbox", { name: "Araçları adına veya işlevine göre ara…" });
  await search.fill("KDV");
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText("Finansal Hesaplayıcılar");
  await search.fill("PDF");
  await expect(cards).not.toHaveCount(0);
  await search.fill("");
  await expect(cards).toHaveCount(34);
});

test("[pdf] PDF merger falls back when Web Workers are unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "Worker", { configurable: true, value: undefined });
  });
  const makePdf = async (label: string) => {
    const pdf = await PDFDocument.create();
    pdf.addPage([300, 300]).drawText(label);
    return Buffer.from(await pdf.save());
  };
  await page.goto("/tr/pdf/pdf-merger");
  await page.locator('input[type="file"]').setInputFiles([
    { name: "fallback-first.pdf", mimeType: "application/pdf", buffer: await makePdf("First") },
    { name: "fallback-second.pdf", mimeType: "application/pdf", buffer: await makePdf("Second") },
  ]);
  await page.getByRole("button", { name: "Dosyaları işle" }).click();
  await expect(page.getByText("Sonucun hazır")).toBeVisible({ timeout: 30_000 });
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Sonucu indir" }).click();
  const download = await downloadPromise;
  const stream = await download.createReadStream();
  expect(stream).not.toBeNull();
  const chunks: Buffer[] = [];
  for await (const chunk of stream!) chunks.push(Buffer.from(chunk));
  const result = await PDFDocument.load(Buffer.concat(chunks));
  expect(result.getPageCount()).toBe(2);
});

test("[pdf] global drag-and-drop adds a PDF to the active file tool", async ({ page }) => {
  const source = await PDFDocument.create();
  source.addPage([300, 300]).drawText("Dropped PDF content");
  const pdf = Buffer.from(await source.save());
  await page.goto("/tr/pdf/pdf-text-extractor");
  await expect(page.locator('html[data-global-drop-ready="true"]')).toBeAttached();
  await page.evaluate((base64) => {
    const bytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
    const file = new File([bytes], "dropped.pdf", { type: "application/pdf" });
    const transfer = new DataTransfer();
    transfer.items.add(file);
    const init = { bubbles: true, cancelable: true, dataTransfer: transfer };
    const target = document.querySelector(".pdf-upload");
    if (!target) throw new Error("PDF upload target not found");
    target.dispatchEvent(new DragEvent("dragenter", init));
    target.dispatchEvent(new DragEvent("dragover", init));
    target.dispatchEvent(new DragEvent("drop", init));
  }, pdf.toString("base64"));
  await expect(page.locator(".pdf-upload strong")).toHaveText("dropped.pdf");
  await page.getByRole("button", { name: "Metni çıkar" }).click();
  await expect(page.locator(".result-text")).toContainText("Dropped PDF content");
});

test("[pdf] PDF Editor applies a text signature, watermark and page number", async ({ page }) => {
  const source = await PDFDocument.create();
  source.addPage([300, 300]).drawText("Original page");
  const pdf = Buffer.from(await source.save());
  await page.goto("/tr/pdf/pdf-editor");
  await page
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: "original.pdf", mimeType: "application/pdf", buffer: pdf });
  await expect(page.locator(".pdf-list-heading")).toContainText("original.pdf");
  await page.getByLabel("Filigran metni").fill("CONFIDENTIAL");
  const signatureCanvas = page.locator('canvas[aria-label="İmza çiz"]');
  const canvasBox = await signatureCanvas.boundingBox();
  if (!canvasBox) throw new Error("Signature pad is not visible");
  await page.mouse.move(canvasBox.x + 30, canvasBox.y + 55);
  await page.mouse.down();
  await page.mouse.move(canvasBox.x + 80, canvasBox.y + 30);
  await page.mouse.move(canvasBox.x + 130, canvasBox.y + 60);
  await page.mouse.up();
  await page.getByLabel("Sayfa numarası ekle").check();
  await page.getByRole("button", { name: "Değişiklikleri uygula" }).click();
  await expect(page.getByRole("button", { name: "PDF'i indir" })).toBeVisible({ timeout: 30_000 });
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "PDF'i indir" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("edited-document.pdf");
  const output = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of output) chunks.push(Buffer.from(chunk));
  const result = await PDFDocument.load(Buffer.concat(chunks));
  expect(result.getPageCount()).toBe(1);
});

test("[images] image metadata cleaner re-encodes the image as a JPG", async ({ page }) => {
  const base64 = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 2;
    canvas.height = 2;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas unavailable");
    context.fillRect(0, 0, 2, 2);
    return canvas.toDataURL("image/png").split(",")[1];
  });
  await page.goto("/tr/images/image-metadata-cleaner");
  await page.locator('input[type="file"]').setInputFiles({
    name: "sample.png",
    mimeType: "image/png",
    buffer: Buffer.from(base64, "base64"),
  });
  await page.getByRole("button", { name: "Dönüştür ve temizle" }).click();
  await expect(page.getByRole("button", { name: "JPG indir" })).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "JPG indir" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("sample-clean.jpg");
});

test("[developer] SHA-256 utility hashes text correctly", async ({ page }) => {
  await page.goto("/tr/developer/sha256-hash");
  await page.getByLabel("Girdi").fill("abc");
  await page.getByRole("button", { name: "İşle" }).click();
  await expect(page.locator(".result-text")).toContainText(
    "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
  );
});

test("[developer] text cleaner applies selected cleanup rules", async ({ page }) => {
  await page.goto("/tr/tools/text-cleaner");
  await page.getByLabel("Girdi metni").fill("  alpha  beta  \n\nalpha beta  ");
  await page.getByRole("button", { name: "Metni temizle" }).click();
  await expect(page.locator(".result-text")).toHaveText("alpha beta\n\nalpha beta");
});

test("[developer] JWT decoder exposes the header and payload with a signature disclaimer", async ({
  page,
}) => {
  const header = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(JSON.stringify({ sub: "123", name: "Ada" })).toString("base64url");
  await page.goto("/tr/developer/jwt-decoder");
  await page.getByLabel("Girdi").fill(`${header}.${payload}.`);
  await page.getByRole("button", { name: "İşle" }).click();
  await expect(page.locator(".result-text")).toContainText("Ada");
  await expect(page.getByText(/imzasını doğrulamaz/)).toBeVisible();
});

test("[developer] timestamp converter recognizes Unix seconds", async ({ page }) => {
  await page.goto("/tr/developer/timestamp-converter");
  await page.getByLabel("Girdi").fill("1700000000");
  await page.getByRole("button", { name: "İşle" }).click();
  await expect(page.locator(".result-text")).toContainText("2023-11-14T22:13:20.000Z");
});

test("[developer] regex tester returns matches and capture data", async ({ page }) => {
  await page.goto("/tr/developer/regex-tester");
  await page.getByLabel("Düzenli ifade").fill("\\bcat\\b");
  await page.getByLabel("Bayraklar").fill("gm");
  await page.getByLabel("Test metni").fill("cat dog cat");
  await page.getByRole("button", { name: "İşle" }).click();
  await expect(page.locator(".result-text")).toContainText('"match": "cat"');
});

test("[developer] CSV ⇄ JSON accepts a CSV file", async ({ page }) => {
  await page.goto("/tr/developer/csv-json-converter");
  await page.locator('input[type="file"]').setInputFiles({
    name: "people.csv",
    mimeType: "text/csv",
    buffer: Buffer.from("name,city\nAda,Istanbul"),
  });
  await expect(page.getByLabel("Girdi")).toHaveValue(/Ada/);
  await page.getByRole("button", { name: "Dönüştür" }).click();
  await expect(page.locator(".result-text")).toContainText('"name": "Ada"');
});

test("[images] image converter accepts BMP and exports JPEG rather than WebP", async ({ page }) => {
  const bmp = Buffer.alloc(58);
  bmp.write("BM", 0, "ascii");
  bmp.writeUInt32LE(58, 2);
  bmp.writeUInt32LE(54, 10);
  bmp.writeUInt32LE(40, 14);
  bmp.writeInt32LE(1, 18);
  bmp.writeInt32LE(1, 22);
  bmp.writeUInt16LE(1, 26);
  bmp.writeUInt16LE(24, 28);
  bmp.writeUInt32LE(4, 34);
  bmp[56] = 255;
  await page.goto("/tr/images/image-converter");
  await page
    .locator('input[type="file"]')
    .setInputFiles({ name: "pixel.bmp", mimeType: "image/bmp", buffer: bmp });
  await page.getByRole("button", { name: "Görseli dönüştür" }).click();
  await expect(page.getByRole("button", { name: "Görseli indir" })).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Görseli indir" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("pixel-explore.jpg");
});

test("[pdf] PDF Editor removes, reorders and inserts pages", async ({ page }) => {
  const original = await PDFDocument.create();
  for (const label of ["Page one", "Page two", "Page three"]) {
    original.addPage([300, 300]).drawText(label);
  }
  const inserted = await PDFDocument.create();
  inserted.addPage([300, 300]).drawText("Inserted page");

  await page.goto("/tr/pdf/pdf-editor");
  const uploads = page.locator(".pdf-upload input[type='file']");
  await uploads.nth(0).setInputFiles({
    name: "pages.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await original.save()),
  });
  await expect(page.locator(".pdf-file-row")).toHaveCount(3);
  await page.getByRole("button", { name: "Sayfayı kaldır" }).nth(1).click();
  await page.getByRole("button", { name: "Aşağı taşı" }).first().click();
  await uploads.nth(1).setInputFiles({
    name: "insert.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await inserted.save()),
  });

  await page.getByRole("button", { name: "Değişiklikleri uygula" }).click();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "PDF'i indir" }).click();
  const download = await downloadPromise;
  const stream = await download.createReadStream();
  expect(stream).not.toBeNull();
  const chunks: Buffer[] = [];
  for await (const chunk of stream!) chunks.push(Buffer.from(chunk));
  const output = await PDFDocument.load(Buffer.concat(chunks));
  expect(output.getPageCount()).toBe(3);
});

test("[developer] CSV converter handles quoted multiline headers and semicolon files", async ({
  page,
}) => {
  await page.goto("/tr/developer/csv-json-converter");
  await page.getByRole("textbox", { name: "Girdi" }).fill('"name\nalias";city\nAda;Istanbul');
  await page.getByRole("button", { name: "Dönüştür" }).click();
  await expect(page.locator(".csv-output")).toContainText('"name\\nalias": "Ada"');
  await expect(page.locator(".csv-output")).toContainText('"city": "Istanbul"');
});

test("[core] financial calculators reject invalid discount rates and zero-person splits", async ({
  page,
}) => {
  await page.goto("/tr/calculators/financial-calculators");
  await page.getByRole("button", { name: "İndirim" }).click();
  const fields = page.locator('.calc-fields input[type="number"]');
  await fields.nth(0).fill("100");
  await fields.nth(1).fill("150");
  await expect(page.locator(".calc-empty")).toBeVisible();

  await page.getByRole("button", { name: "Bahşiş" }).click();
  await fields.nth(0).fill("100");
  await fields.nth(1).fill("10");
  await fields.nth(2).fill("0");
  await expect(page.locator(".calc-empty")).toBeVisible();
});

test("[pdf] PDF splitter exports one PDF per page in a ZIP archive", async ({ page }) => {
  const source = await PDFDocument.create();
  source.addPage([300, 300]).drawText("First");
  source.addPage([300, 300]).drawText("Second");
  await page.goto("/tr/pdf/pdf-splitter");
  await page.locator('input[type="file"]').setInputFiles({
    name: "two-pages.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await source.save()),
  });
  await page.getByRole("button", { name: "Dosyaları işle" }).click();
  await expect(page.getByText("Sonucun hazır")).toBeVisible({ timeout: 30_000 });
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Sonucu indir" }).click();
  const download = await downloadPromise;
  const stream = await download.createReadStream();
  expect(stream).not.toBeNull();
  const chunks: Buffer[] = [];
  for await (const chunk of stream!) chunks.push(Buffer.from(chunk));
  const archive = await JSZip.loadAsync(Buffer.concat(chunks));
  const names = Object.keys(archive.files).filter((name) => name.endsWith(".pdf"));
  expect(names).toHaveLength(2);
  for (const name of names)
    expect(
      (await PDFDocument.load(await archive.file(name)!.async("uint8array"))).getPageCount(),
    ).toBe(1);
});

test("[pdf] PDF rotation applies the selected angle to every page", async ({ page }) => {
  const source = await PDFDocument.create();
  source.addPage([300, 300]);
  source.addPage([300, 300]);
  await page.goto("/tr/pdf/pdf-rotate");
  await page.locator('input[type="file"]').setInputFiles({
    name: "rotate.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await source.save()),
  });
  await page.getByLabel("Döndürme").selectOption("-90");
  await page.getByRole("button", { name: "Dosyaları işle" }).click();
  await expect(page.getByText("Sonucun hazır")).toBeVisible({ timeout: 30_000 });
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Sonucu indir" }).click();
  const download = await downloadPromise;
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream!) chunks.push(Buffer.from(chunk));
  const output = await PDFDocument.load(Buffer.concat(chunks));
  expect(output.getPages().map((item) => item.getRotation().angle)).toEqual([270, 270]);
});

test("[pdf] PDF to image exports a ZIP containing rendered page images", async ({ page }) => {
  const source = await PDFDocument.create();
  source.addPage([240, 240]).drawText("Render this page");
  await page.goto("/tr/pdf/pdf-to-image");
  await page.locator('input[type="file"]').setInputFiles({
    name: "render.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await source.save()),
  });
  await page.getByRole("button", { name: "Dosyaları işle" }).click();
  await expect(page.getByText("Sonucun hazır")).toBeVisible({ timeout: 30_000 });
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Sonucu indir" }).click();
  const download = await downloadPromise;
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream!) chunks.push(Buffer.from(chunk));
  const archive = await JSZip.loadAsync(Buffer.concat(chunks));
  expect(Object.keys(archive.files)).toContain("page-1.png");
});

test("[pdf] image to PDF creates one page per uploaded image", async ({ page }) => {
  const png = await page.evaluate(async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 8;
    canvas.height = 8;
    const context = canvas.getContext("2d")!;
    context.fillStyle = "#2468ac";
    context.fillRect(0, 0, 8, 8);
    const blob = await new Promise<Blob>((resolve) =>
      canvas.toBlob((value) => resolve(value!), "image/png"),
    );
    return Array.from(new Uint8Array(await blob.arrayBuffer()));
  });
  await page.goto("/tr/pdf/image-to-pdf");
  await page.locator('input[type="file"]').setInputFiles([
    { name: "one.png", mimeType: "image/png", buffer: Buffer.from(png) },
    { name: "two.png", mimeType: "image/png", buffer: Buffer.from(png) },
  ]);
  await page.getByRole("button", { name: "Dosyaları işle" }).click();
  await expect(page.getByText("Sonucun hazır")).toBeVisible({ timeout: 30_000 });
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Sonucu indir" }).click();
  const download = await downloadPromise;
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream!) chunks.push(Buffer.from(chunk));
  const output = await PDFDocument.load(Buffer.concat(chunks));
  expect(output.getPageCount()).toBe(2);
});

test("[core] header language and theme controls work with keyboard input", async ({ page }) => {
  await page.goto("/tr/");

  const languageMenu = page.locator(".language-menu");
  const languageTrigger = languageMenu.locator(".language-switch-button");
  await languageTrigger.focus();
  await page.keyboard.press("Enter");
  await expect(languageMenu).toHaveAttribute("open", "");
  await expect(languageMenu.getByRole("link", { name: /English/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(languageMenu).not.toHaveAttribute("open", "");

  const themeToggle = page.getByRole("button", { name: /^Tema:/ });
  await themeToggle.focus();
  const previousLabel = await themeToggle.getAttribute("aria-label");
  await page.keyboard.press("Enter");
  await expect(themeToggle).not.toHaveAttribute("aria-label", previousLabel ?? "");
});

test("[mobile] header stays within a 390px viewport in both locales", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });

  for (const locale of ["tr", "en"]) {
    await page.goto("/" + locale + "/");
    const header = page.locator(".site-header");
    const brand = header.locator(".brand");
    const navigation = header.locator(".desktop-nav");
    const actions = header.locator(".header-actions");

    await expect(brand).toBeVisible();
    await expect(navigation).toBeVisible();
    await expect(navigation.locator(".nav-link")).toHaveCount(3);
    await expect(actions.locator(".language-switch-button")).toBeVisible();
    await expect(actions.locator(".theme-toggle")).toBeVisible();

    const dimensions = await page.evaluate(() => {
      const header = document.querySelector(".site-header");
      if (!(header instanceof HTMLElement)) throw new Error("Header not found");
      const viewport = document.documentElement.clientWidth;
      const headerBox = header.getBoundingClientRect();
      const elements = [".brand", ".desktop-nav", ".header-actions"].map((selector) => {
        const element = header.querySelector(selector);
        if (!(element instanceof HTMLElement)) throw new Error(selector + " not found");
        const rect = element.getBoundingClientRect();
        return { selector, left: rect.left, right: rect.right };
      });
      return {
        viewport,
        documentWidth: document.documentElement.scrollWidth,
        headerLeft: headerBox.left,
        headerRight: headerBox.right,
        elements,
      };
    });

    expect(dimensions.documentWidth, JSON.stringify(dimensions)).toBeLessThanOrEqual(391);
    for (const element of dimensions.elements) {
      expect(element.left, JSON.stringify({ locale, element })).toBeGreaterThanOrEqual(
        dimensions.headerLeft - 1,
      );
      expect(element.right, JSON.stringify({ locale, element })).toBeLessThanOrEqual(
        dimensions.headerRight + 1,
      );
    }
  }
});

test("[mobile] core workspaces have no horizontal overflow at phone width", async ({ page }) => {
  for (const route of [
    "/tr/pdf/pdf-editor",
    "/tr/images/image-compressor",
    "/tr/developer/csv-json-converter",
    "/tr/calculators/financial-calculators",
    "/tr/images/psd-editor",
  ]) {
    await page.goto(route);
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(dimensions.content, route).toBeLessThanOrEqual(dimensions.viewport + 1);
  }
});

test("[core] analysis workflow loads sample data, maps columns and exports CSV", async ({
  page,
}) => {
  await page.goto("/tr/analysis");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByText("Analiz araçları hazırlanıyor")).toBeVisible();
  await expect(page.locator(".text-tool-card")).toHaveCount(0);
  await expect(page.locator(".site-header").getByRole("link", { name: "Analiz" })).toBeVisible();

  await page.getByRole("button", { name: "Örnek veriyi yükle" }).click();
  await expect(page.getByRole("table")).toBeVisible();
  await expect(page.getByRole("button", { name: "Eşlenen veriyi CSV olarak indir" })).toBeEnabled();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Eşlenen veriyi CSV olarak indir" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("analysis-data.csv");
});
