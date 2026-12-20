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

test("[text] text diff runs asynchronously and enforces input limits", async ({ page }) => {
  await page.goto("/tr/text/text-diff");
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
  await page.goto("/tr/developer/qr-code-generator");
  await expect(page.locator("h1")).toContainText("QR Kod OluÅŸturucu");
  await expect(page.locator('meta[¶»§q«^