import { createHash } from "node:crypto";
import JSZip from "jszip";
import { expect, test } from "@playwright/test";

test("[core] analysis category count", async ({ page }) => {
  await page.goto("/tr/tools");
  await expect(page.locator(".tool-directory-count")).toContainText("39");
  await expect(page.locator(".tool-category-section")).toHaveCount(6);
  await expect(
    page.locator(".tools-accent-analysis .tool-directory-card"),
  ).toHaveCount(5);

  const accents = await page
    .locator(".tools-accent-pdf")
    .evaluate((element) =>
      getComputedStyle(element).getPropertyValue("--tool-accent").trim(),
    );
  expect(accents).toBe("#c77d86");
});

test("[developer] global drop reaches workspaces", async ({ page }) => {
  const dropFile = async (name: string, type: string, content: string) => {
    await page.evaluate(
      ({ name, type, content }) => {
        const transfer = new DataTransfer();
        transfer.items.add(new File([content], name, { type }));
        document.body.dispatchEvent(
          new DragEvent("drop", {
            bubbles: true,
            cancelable: true,
            dataTransfer: transfer,
          }),
        );
      },
      { name, type, content },
    );
  };

  await page.goto("/tr/developer/sha256-hash");
  await expect(page.locator("html")).toHaveAttribute(
    "data-global-drop-ready",
    "true",
  );
  await dropFile("sample.txt", "text/plain", "drop test");
  await page.getByRole("button", { name: "İşle" }).click();
  await expect(page.locator(".result-text")).toHaveText(
    createHash("sha256").update("drop test").digest("hex"),
  );

  await page.goto("/tr/developer/csv-json-converter");
  await dropFile("sample.csv", "text/csv", "name,city\nAda,Istanbul");
  await expect(page.getByRole("textbox", { name: "Girdi" })).toHaveValue(
    "name,city\nAda,Istanbul",
  );
  await page.getByRole("button", { name: "Dönüştür" }).click();
  await expect(page.locator(".csv-output")).toContainText('"name": "Ada"');

  await page.goto("/tr/tools/text-cleaner");
  await dropFile("sample.txt", "text/plain", "hello   world");
  await expect(page.locator("textarea.tool-textarea")).toHaveValue(
    "hello   world",
  );
  await page.getByRole("button", { name: "Metni temizle" }).click();
  await expect(page.locator(".result-text")).toHaveText("hello world");
});

test("[analysis] CVR imports XLSX", async ({ page }) => {
  const workbook = new JSZip();
  workbook.file(
    "xl/worksheets/sheet1.xml",
    `<?xml version="1.0" encoding="UTF-8"?>
      <worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
        <sheetData>
          <row r="1">
            <c r="A1" t="inlineStr"><is><t>segment</t></is></c>
            <c r="B1" t="inlineStr"><is><t>previous_sessions</t></is></c>
            <c r="C1" t="inlineStr"><is><t>previous_orders</t></is></c>
            <c r="D1" t="inlineStr"><is><t>current_sessions</t></is></c>
            <c r="E1" t="inlineStr"><is><t>current_orders</t></is></c>
          </row>
          <row r="2">
            <c r="A2" t="inlineStr"><is><t>Organic</t></is></c>
            <c r="B2"><v>1200</v></c>
            <c r="C2"><v>96</v></c>
            <c r="D2"><v>900</v></c>
            <c r="E2"><v>81</v></c>
          </row>
        </sheetData>
      </worksheet>`,
  );
  const buffer = await workbook.generateAsync({ type: "nodebuffer" });

  await page.goto("/tr/analysis/cvr-drop-analysis");
  await page.locator(".analysis-data-import input").setInputFiles({
    name: "cvr.xlsx",
    mimeType:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    buffer,
  });
  await expect(page.getByText("cvr.xlsx")).toBeVisible();
  await expect(page.locator('input[value="1200"]')).toHaveCount(1);
});


test("[core] tool directory supports clearing search and narrow layouts", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/tr/tools");

  const search = page.getByRole("textbox", { name: /Araçları adına veya işlevine göre ara/ });
  await search.fill("olmayan-arac");
  await expect(page.getByRole("status").first()).toContainText("0");
  await expect(page.getByText("Aramanla eşleşen araç bulunamadı.")).toBeVisible();

  await page.getByRole("button", { name: "Aramayı temizle" }).first().click();
  await expect(search).toHaveValue("");
  await expect(page.locator(".tool-directory-card")).toHaveCount(39);

  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
  }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);
});


test("[analysis] analysis workspaces remain usable on narrow screens", async ({ page }) => {
  for (const route of [
    "/tr/analysis/cvr-drop-analysis",
    "/tr/analysis/search-gap-analyzer",
    "/tr/analysis/profitability-analysis",
  ]) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(route);
    await expect(page.locator(".gen-workspace")).toBeVisible();
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
    }));
    expect(
      dimensions.document,
      `Unexpected horizontal overflow on ${route}`,
    ).toBeLessThanOrEqual(dimensions.viewport);
  }
});

test("[analysis] search gap workspace supports imported and pasted data on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/tr/analysis/search-gap-analyzer");
  await expect(page.getByRole("textbox", { name: "Arama verileri" })).toBeVisible();
  await expect(page.getByRole("textbox", { name: /İsteğe bağlı katalog/ })).toBeVisible();
  await page.getByRole("button", { name: "Analiz et" }).click();
  await expect(page.getByRole("heading", { name: "Bulgular" })).toBeVisible();
});
