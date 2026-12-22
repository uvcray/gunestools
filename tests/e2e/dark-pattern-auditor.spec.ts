import { test, expect } from "@playwright/test";

test("Dark Pattern Auditor reviews pasted HTML without rendering it", async ({ page }) => {
  await page.goto("/tr/analysis/dark-pattern-auditor");
  await expect(page.getByRole("heading", { name: "Dark Pattern Denetçisi" })).toBeVisible();
  await page.getByRole("button", { name: "Denetimi çalıştır" }).click();
  await expect(page.getByText("Aciliyet veya kıtlık ifadesi")).toBeVisible();
  await expect(page.getByText("Önceden seçili kutu")).toBeVisible();
  await expect(page.getByText(/hukuki ihlal tespiti değildir/)).toBeVisible();
});
