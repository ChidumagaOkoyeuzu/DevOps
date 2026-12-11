// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

// Stops the integration tests running against a database that matters.
// They delete everything between tests.

import "dotenv/config";

const url = process.env.DATABASE_URL_POOLED ?? "";
if (!/@(localhost|127\.0\.0\.1)[:/]/.test(url)) {
  throw new Error(
    "Integration tests wipe the database, so they only run against a local one. " +
      "Set DATABASE_URL_POOLED to postgresql://...@localhost:5432/<test database>",
  );
}
process.env.BETTER_AUTH_SECRET ??= "integration-tests-only-not-a-real-secret";
process.env.BETTER_AUTH_URL ??= "http://localhost:3000";
