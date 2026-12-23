import { defineConfig } from "@playwright/test";

const ci = Boolean(process.env.CI);

export default defineConfig({
  testDir: "e2e",
  forbidOnly: ci,
  reporter: ci ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:23100",
    // Set to "chrome" to use an installed Chrome instead of Playwright's browser
    channel: process.env.E2E_CHANNEL,
    viewport: { width: 1280, height: 900 },
    // Not the server's, so that a time rendered on both fails to hydrate
    timezoneId: "America/Los_Angeles",
    screenshot: "only-on-failure",
    trace: "retain-on-failure"
  }
});
