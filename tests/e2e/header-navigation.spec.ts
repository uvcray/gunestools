import { expect, test } from "@playwright/test";

test("[core] [navigation] desktop header has a direct All Tools link", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/tr");

  const navigation = page.getByTestId("desktop-navigation");
  await expect(navigation).toBeVisible();
  const toolsLink = navigation.getByRole("link", { name: "Tüm Araçlar" });
  await expect(toolsLink).toBeVisible();
  await expect(toolsLink).toHaveAttribute("href", "/tr/tools");
  await expect(toolsLink).toHaveClass(/nav-link-discover/);
  await expect(navigation.getByRole("link", { name: "Ana sayfa" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Ana sayfa", exact: true })).toBeVisible();
  await expect(page.getByTestId("mobile-navigation")).toBeHidden();

  await toolsLink.click();
  await expect(page).toHaveURL((url) => url.pathname === "/tr/tools");
  await expect(page.getByRole("heading", { name: "Analiz", exact: true })).toBeVisible();
});

test("[navigation] mobile menu opens, navigates and closes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/tr");

  await expect(page.getByTestId("desktop-navigation")).toBeHidden();
  const mobileMenu = page.getByTestId("mobile-navigation");
  await expect(mobileMenu).toBeVisible();

  await mobileMenu.locator(":scope > summary").click();
  const panel = mobileMenu.locator("nav");
  await expect(panel).toBeVisible();
  await expect(mobileMenu.locator(":scope > summary svg").nth(0)).toBeHidden();
  await expect(mobileMenu.locator(":scope > summary svg").nth(1)).toBeVisible();
  await expect(panel.getByRole("link", { name: "Tüm Araçlar" })).toBeVisible();

  await mobileMenu.getByRole("link", { name: "Tüm Araçlar" }).click();
  await expect(page).toHaveURL((url) => url.pathname === "/tr/tools");
  await expect(mobileMenu).not.toHaveAttribute("open", "");
});

test("[navigation] logo returns to homepage from a secondary page", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/tr/analysis");
  await page.getByRole("link", { name: "Ana sayfa", exact: true }).click();
  await expect(page).toHaveURL((url) => url.pathname === "/tr");
});

test("[navigation] mobile menu closes with Escape and restores focus", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/tr");

  const mobileMenu = page.getByTestId("mobile-navigation");
  const trigger = mobileMenu.locator(":scope > summary");
  await trigger.click();
  await expect(mobileMenu.locator("nav")).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(mobileMenu).not.toHaveAttribute("open", "");
  await expect(trigger).toBeFocused();
});
