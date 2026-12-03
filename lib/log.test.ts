// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import { afterEach, describe, expect, it, vi } from "vitest";
import { formatLog, log, redact } from "./log";

afterEach(() => vi.restoreAllMocks());

describe("redact", () => {
  it("hides passwords, secrets, tokens and cookies, at any depth", () => {
    expect(
      redact({
        username: "amara",
        password: "jollof-2026",
        body: { newPassword: "x", apiKey: "123", nested: [{ token: "t" }] },
        headers: { cookie: "session=abc", Authorization: "Bearer x" },
      }),
    ).toEqual({
      username: "amara",
      password: "[hidden]",
      body: {
        newPassword: "[hidden]",
        apiKey: "[hidden]",
        nested: [{ token: "[hidden]" }],
      },
      headers: { cookie: "[hidden]", Authorization: "[hidden]" },
    });
  });

  it("leaves plain values alone", () => {
    expect(redact("text")).toBe("text");
    expect(redact(null)).toBeNull();
  });
});

describe("formatLog", () => {
  it("writes one line of JSON with the level, event and time", () => {
    const line = formatLog(
      "info",
      "recipe.created",
      { recipeId: "r1" },
      new Date("2026-11-26T10:00:00Z"),
    );
    expect(JSON.parse(line)).toEqual({
      level: "info",
      event: "recipe.created",
      time: "2026-11-26T10:00:00.000Z",
      recipeId: "r1",
    });
    expect(line).not.toContain("\n");
  });
});

describe("log", () => {
  it("sends errors to console.error with the message", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    log.error("upload.failed", new Error("Cloudinary said 401"), {
      userId: "u1",
    });
    const written = JSON.parse(spy.mock.calls[0][0]);
    expect(written).toMatchObject({
      level: "error",
      event: "upload.failed",
      userId: "u1",
      error: "Cloudinary said 401",
    });
  });

  it("sends info to console.log and warnings to console.warn", () => {
    const info = vi.spyOn(console, "log").mockImplementation(() => {});
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    log.info("recipe.deleted", { recipeId: "r1" });
    log.warn("health.slow", { ms: 900 });
    expect(JSON.parse(info.mock.calls[0][0]).event).toBe("recipe.deleted");
    expect(JSON.parse(warn.mock.calls[0][0]).level).toBe("warn");
  });

  it("copes with something thrown that isn't an Error", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    log.error("odd", "just a string");
    expect(JSON.parse(spy.mock.calls[0][0]).error).toBe("just a string");
  });
});
