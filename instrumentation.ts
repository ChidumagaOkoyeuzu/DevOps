// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

// Next.js calls this for every error on the server (pages, API routes,
// server actions), so they all show up in Vercel's logs in the same format.

import type { Instrumentation } from "next";
import { log } from "@/lib/log";

export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context,
) => {
  log.error("request.failed", error, {
    method: request.method,
    path: request.path, // headers are left out: they hold the login cookie
    route: context.routePath,
    type: context.routeType,
    digest:
      typeof error === "object" && error !== null && "digest" in error
        ? String(error.digest)
        : undefined,
  });
};
