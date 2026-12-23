import { expect, test } from "@playwright/test";

test("[core] Homepage reveals its workspaces as sections enter view", async ({ page }) => {
  await page.goto("/tr/");

  const hero = page.locator(".gt2-hero[data-reveal]");
  await expect(hero).toBeVisible();
  await expect(hero).toHaveClass(/is-visible/);

  const cards = page.locator(".gt2-workspace-card[data-reveal]");
  await expect(cards).toHaveCount(4);
  await cards.first().scrollIntoViewIfNeeded();
  await expect(cards.first()).toHaveClass(/is-visible/);
  await cards.last().scrollIntoViewIfNeeded();
  await expect(cards.last()).toHaveClass(/is-visible/);
});

test("[core] Homepage motion respects reduced-motion preferences", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/tr/");

  await expect(page.locator("html")).not.toHaveClass(/gt2-motion-ready/);
  await expect(page.locator(".gt2-hero-art")).toHaveCSS("animation-name", "none");
  await expect(page.locator(".gt2-workspace-card").first()).toHaveCSS("opacity", "1");
});


test("[core] Homepage remains usable at narrow mobile widths", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/tr/");

  await expect(page.locator(".gt2-hero h1")).toBeVisible();
  await expect(page.locator(".gt2-workspace-card")).toHaveCount(4);
  await expect(page.locator(".gt2-featured-row")).toHaveCount(4);

  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
  }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);
});
