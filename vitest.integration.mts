// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

// Integration tests: real database, real queries, real Better Auth.
// Run with `npm run test:integration` against a database you can wipe (never Neon production or staging).

import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["tests/integration/**/*.int.test.ts"],
    setupFiles: ["tests/integration/setup.ts"],
    // One file at a time: they share one database
    fileParallelism: false,
    testTimeout: 20_000,
  },
});
