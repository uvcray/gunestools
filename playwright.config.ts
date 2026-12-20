import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: "http://127.0.0.1:4173", trace: "retain-on-failure", screenshot: "only-on-failure" },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile-chromium", use: { ...devices["Pixel 7"] } },
    { name: "firefox-compat", testMatch: "phase5-quality.spec.ts", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit-compat", testMatch: "phase5-quality.spec.ts", grepInvert: /a11y|keyboard search/, use: { ...devices["Desktop Safari"] } }
  ],
  webServer: {
    command: "node scripts/serve-static.mjs",
    url: "http://127.0.0.1:4173/tr/",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000
  }
});
