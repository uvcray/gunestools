import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const accessibilityPages = [
  { name: "homepage", path: "/tr/" },
  { name: "tool directory", path: "/tr/tools" },
  { name: "image compressor", path: "/tr/images/image-compressor" },
];

for (const route of accessibilityPages) {
  test(`[a11y] ${route.name} has no WCAG 2.1 A/AA automated violations`, async ({ page }) => {
    await page.goto(route.path);
    await expect(page.locator("main")).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    expect(results.violations).toEqual([]);
  });
}

test("[compat] primary navigation and tool search work with keyboard input", async ({ page }) => {
  await page.goto("/tr/");
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toBeVisible();

  const search = page.getByRole("combobox");
  await expect(search).toBeVisible();
  await search.fill("PDF");
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/pdf/);
});

test("[compat] reduced-motion preference is respected without breaking the page", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/tr/");
  const reducedMotion = await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  expect(reducedMotion).toBe(true);
  await expect(page.locator("main")).toBeVisible();
});
