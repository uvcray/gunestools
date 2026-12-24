import { expect, test } from "@playwright/test";

test("[core] [navigation] desktop tools menu contains the directory and analysis", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/tr");

  const navigation = page.getByTestId("desktop-navigation");
  await expect(navigation).toBeVisible();
  const toolsMenu = navigation.locator("details");
  await expect(toolsMenu.locator("summary")).toHaveText("Tüm Araçlar");
  await expect(toolsMenu.locator("summary")).toHaveClass(/nav-link-discover/);
  await toolsMenu.locator("summary").click();
  await expect(toolsMenu.getByRole("link", { name: "Araç Dizini" })).toBeVisible();
  await expect(toolsMenu.getByRole("link", { name: "Analiz" })).toBeVisible();
  await expect(navigation.getByRole("link", { name: "Ana sayfa" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Ana sayfa", exact: true })).toBeVisible();
  await expect(page.getByTestId("mobile-navigation")).toBeHidden();

  await page.keyboard.press("ArrowDown");
  await expect(toolsMenu.getByRole("link", { name: "Araç Dizini" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(toolsMenu.getByRole("link", { name: "Analiz" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(toolsMenu).not.toHaveAttribute("open", "");
  await expect(toolsMenu.locator("summary")).toBeFocused();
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
  await expect(panel.locator("details > summary")).toHaveText("Araçlar");
  await expect(panel.getByRole("link", { name: "Araç Dizini" })).toBeVisible();
  await expect(panel.getByRole("link", { name: "Analiz" })).toBeVisible();
  await expect(panel.getByRole("link", { name: "Ana sayfa" })).toHaveCount(0);

  await mobileMenu.getByRole("link", { name: "Analiz" }).click();
  await expect(page).toHaveURL((url) => url.pathname === "/tr/analysis");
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
