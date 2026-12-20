import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const accessibilityPages = [
  { name: "Turkish homepage", path: "/tr/" },
  { name: "English homepage", path: "/en/" },
  { name: "tool directory", path: "/tr/tools" },
  { name: "image compressor", path: "/tr/images/image-compressor" },
];

for (const route of accessibilityPages) {
  for (const theme of ["light", "dark"] as const) {
    test(`[a11y] ${route.name} (${theme})`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(route.path);
      await page.evaluate((mode) => {
        document.documentElement.classList.toggle("dark", mode === "dark");
        document.documentElement.style.colorScheme = mode;
      }, theme);
      await expect(page.locator("main")).toBeVisible();

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();

      expect(results.violations).toEqual([]);
    });
  }
}

test("[compat] keyboard search", async ({ page }) => {
  await page.goto("/tr/");
  await page.waitForLoadState("networkidle");
  const search = page.getByRole("combobox");
  await expect(search).toBeVisible();
  await search.click();
  await search.pressSequentially("PDF");
  await expect(search).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/pdf/);
});

test("[compat] reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/tr/");
  const reducedMotion = await page.evaluate(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  expect(reducedMotion).toBe(true);
  await expect(page.locator("main")).toBeVisible();
});
