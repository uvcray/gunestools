import { expect, test } from "@playwright/test";

test("[core] Homepage reveals its workspaces as sections enter view", async ({ page }) => {
  await page.goto("/tr/");

  const hero = page.locator(".gt2-hero[data-reveal]");
  await expect(hero).toBeVisible();
  await expect(hero).toHaveClass(/is-visible/);

  const cards = page.locator(".gt2-workspace-card[data-reveal]");
  await expect(cards).toHaveCount(3);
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
