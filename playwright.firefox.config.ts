import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/firefox",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 2,
  timeout: 45_000,
  // Fresh Firefox setup varies across CI runners. Allow the full suite an hour;
  // the regression job leaves another five minutes for setup and reports.
  globalTimeout: process.env.CI ? 60 * 60_000 : undefined,
  expect: { timeout: 7_500 },
  outputDir: "firefox-test-results",
  reporter: [
    ["list"],
    ["html", { open: "never", outputFolder: "firefox-playwright-report" }],
    ["junit", { outputFile: "firefox-test-results/junit.xml" }]
  ],
  projects: [
    { name: "firefox", testIgnore: "**/live/**" },
    {
      name: "firefox-live",
      testMatch: process.env.TEST_GREP === "clean browsing audit" ? "**/clean-*-audit.spec.ts" : "**/live/**/*.spec.ts",
      timeout: 90_000
    }
  ]
});
