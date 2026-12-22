import { test, expect } from "@playwright/test";

test("Profitability Analyzer calculates POAS and net CVR", async ({ page }) => {
  await page.goto("/tr/analysis/profitability-analysis");
  await expect(page.getByRole("heading", { name: "Kârlılık Analizcisi" })).toBeVisible();
  await expect(page.getByText("Gerçek ROAS (POAS)")).toBeVisible();
  await expect(page.getByText("Net CVR")).toBeVisible();
  await expect(
    page.getByText(
      "Hem iptal hem iade olarak sayılan siparişleri burada belirt. Bu sayı net sipariş hesabında bir kez geri eklenir.",
    ),
  ).toBeVisible();
  await expect(page.getByText("9,3%")).toBeVisible();
});
