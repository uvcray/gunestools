import { expect, test } from "@playwright/test";

test("[core] [navigation] desktop header keeps tools and analysis as primary destinations", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/tr");

  const navigation = page.getByTestId("desktop-navigation");
  await expect(navigation).toBeVisible();
  await expect(navigation.getByRole("link", { name: "Araçlar" })).toBeVisible();
  await expect(navigation.getByRole("link", { name: "Analiz" })).toBeVisible();
  await expect(navigation.getByRole("link", { name: "Ana sayfa" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Ana sayfa" })).toBeVisible();
  await expect(page.getByTestId("mobile-navigation").locator("nav")).toBeHidden();
});

test("[navigation] mobile menu opens, navigates and closes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/tr");

  await expect(page.getByTestId("desktop-navigation")).toBeHidden();
  const mobileMenu = page.getByTestId("mobile-navigation");
  await expect(mobileMenu).toBeVisible();

  await mobileMenu.locator("summary").click();
  const panel = mobileMenu.locator("nav");
  await expect(panel).toBeVisible();
  await expect(mobileMenu.locator("summary svg")).toHaveCount(2);
  await expect(mobileMenu.locator("summary svg").nth(1)).toBeVisible();
  await expect(panel.getByRole("link", { name: "Araçlar" })).toBeVisible();
  await expect(panel.getByRole("link", { name: "Analiz" })).toBeVisible();
  await expect(panel.getByRole("link", { name: "Ana sayfa" })).toHaveCount(0);

  await mobileMenu.getByRole("link", { name: "Analiz" }).click();
  await expect(page).toHaveURL(/\/tr\/analysis$/);
  await expect(mobileMenu).not.toHaveAttribute("open", "");
});

test("[navigation] logo returns to homepage from a secondary page", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/tr/analysis");
  await page.getByRole("link", { name: "Ana sayfa" }).click();
  await expect(page).toHaveURL(/\/tr$/);
});

test("[navigation] mobile menu closes with Escape and restores focus", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/tr");

  const mobileMenu = page.getByTestId("mobile-navigation");
  const trigger = mobileMenu.locator("summary");
  await trigger.click();
  await expect(mobileMenu.locator("nav")).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(mobileMenu).not.toHaveAttribute("open", "");
  await expect(trigger).toBeFocused();
});
