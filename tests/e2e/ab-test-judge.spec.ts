µÎ-≥˜∂{ˆõµÎ-éÁ`z ^r€9⁄k.ù»Zûùimport { test, expect } from "@playwright/test";
test("A/B Test Judge detects SRM and blocks winner claims", async ({ page }) => {
  await page.goto("/tr/analysis/ab-test-judge");
  await expect(page.getByRole("heading", { name: "A/B Test Hakemi" })).toBeVisible();
  await page.getByLabel("Ziyaret√ßi").nth(0).fill("9000");
  await page.getByLabel("Ziyaret√ßi").nth(1).fill("11000");
  await page.getByRole("button", { name: "Testi deƒüerlendir" }).click();
  await expect(page.getByText(/SRM tespit edildi/)).toBeVisible();
  await expect(page.getByText(/Kazanan ilan edilemez/)).toBeVisible();
});
