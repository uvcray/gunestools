import { expect, test } from "@playwright/test";

test("[core] Homepage exposes task-first shortcuts before the workspace showcase", async ({ page }) => {
  await page.goto("/tr/");

  const toolsNavigation = page.getByRole("navigation", { name: "Ana navigasyon" });
  await expect(toolsNavigation.getByRole("link", { name: "Araçlar", exact: true })).toBeVisible();
  await expect(toolsNavigation.getByRole("link", { name: "Araçları keşfet", exact: true })).toHaveCount(0);

  const quickStart = page.locator(".gt2-task-start");
  await expect(quickStart).toBeVisible();
  await expect(quickStart.getByRole("link", { name: /PDF düzenle/i })).toHaveAttribute(
    "href",
    /pdf\/pdf-editor/,
  );
  await expect(quickStart.getByRole("link", { name: /Görsel sıkıştır/i })).toHaveAttribute(
    "href",
    /images\/image-compressor/,
  );
  await expect(
    quickStart.getByRole("link", { name: /CSV'yi JSON'a dönüştür/i }),
  ).toHaveAttribute("href", /developer\/csv-json-converter/);

  await expect(quickStart).toHaveAttribute("aria-label", "Hızlı işlemler");
  await expect(page.getByRole("heading", { name: /Küçük işler, akıcı çözümler/i })).toHaveCount(0);
});

test("[core] Homepage task shortcuts remain usable on narrow mobile screens", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/tr/");

  const mobileNavigation = page.getByRole("navigation", { name: "Ana navigasyon" });
  await expect(mobileNavigation.getByRole("link", { name: "Araçlar", exact: true })).toBeVisible();

  const links = page.locator(".gt2-task-link");
  await expect(links).toHaveCount(3);
  for (const link of await links.all()) {
    await expect(link).toBeVisible();
    await expect(link).toHaveCSS("min-height", "46px");
  }

  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    page: document.documentElement.scrollWidth,
  }));
  expect(dimensions.page).toBeLessThanOrEqual(dimensions.viewport);
});


test("[core] Homepage keeps three distinct workspace destinations", async ({ page }) => {
  await page.goto("/tr/");

  const workspaces = page.locator(".gt2-workspace-card");
  await expect(workspaces).toHaveCount(3);
  await expect(workspaces.nth(0)).toHaveAttribute("href", /pdf\/pdf-editor/);
  await expect(workspaces.nth(1)).toHaveAttribute("href", /images\/image-compressor/);
  await expect(workspaces.nth(2)).toHaveAttribute("href", /developer\/csv-json-converter/);
});
