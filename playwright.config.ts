// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

// End-to-end tests: a real browser clicking through the real app.
// npm run test:e2e builds nothing: run `npm run build` first, it starts the built app.
// E2E_BASE_URL points them at a site that's already running (the live checks use it).

import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const baseURL = process.env.E2E_BASE_URL ?? `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "e2e",
  // One at a time: the tests share one database
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // Starts the built app, unless E2E_BASE_URL says a site is already running
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: `npm run start -- -p ${PORT}`,
        url: `${baseURL}/api/health`,
        env: { E2E_NO_RATE_LIMIT: "true" },
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
});
