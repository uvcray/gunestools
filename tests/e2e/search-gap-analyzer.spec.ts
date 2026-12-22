import { test, expect } from "@playwright/test";

test("Search Gap Analyzer flags no-click results and keeps catalog matches user-confirmed", async ({
  page,
}) => {
  await page.goto("/tr/analysis/search-gap-analyzer");
  await expect(page.getByRole("heading", { name: "Arama Boşluğu Analizcisi" })).toBeVisible();
  await page.getByRole("button", { name: "Analiz et" }).click();
  await expect(page.getByText("Olası yazım hatası").first()).toBeVisible();
  await expect(page.getByText("Tıklanmayan sonuç").first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Eşleşmeyi onayla" }).first()).toBeVisible();
  await page.getByRole("button", { name: "Eşleşmeyi onayla" }).first().click();
  await expect(page.getByText("Eşleşme onaylandı").first()).toBeVisible();
});
