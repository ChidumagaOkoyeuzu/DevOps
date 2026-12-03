// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

// One line of JSON per event, so Vercel's Logs tab can search and filter them
// (e.g. search for "recipe.deleted" or level:error).
// Anything that looks like a password, secret, token or cookie is blanked out.

type Level = "info" | "warn" | "error";
type Fields = Record<string, unknown>;

const SECRET_KEY = /pass(word)?|secret|token|cookie|authori[sz]ation|api_?key/i;

// Copies the fields with secrets replaced, at any depth
export function redact(value: unknown, depth = 0): unknown {
  if (depth > 5 || value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map((item) => redact(item, depth + 1));
  return Object.fromEntries(
    Object.entries(value).map(([key, inner]) => [
      key,
      SECRET_KEY.test(key) ? "[hidden]" : redact(inner, depth + 1),
    ]),
  );
}

// The line that gets written, e.g. {"level":"info","event":"recipe.created","recipeId":"r1",...}
export function formatLog(
  level: Level,
  event: string,
  fields: Fields = {},
  now = new Date(),
): string {
  return JSON.stringify({
    level,
    event,
    time: now.toISOString(),
    ...(redact(fields) as Fields),
  });
}

function errorFields(error: unknown): Fields {
  if (error instanceof Error) {
    return { error: error.message, errorName: error.name };
  }
  return { error: String(error) };
}

export const log = {
  info(event: string, fields?: Fields) {
    console.log(formatLog("info", event, fields));
  },
  warn(event: string, fields?: Fields) {
    console.warn(formatLog("warn", event, fields));
  },
  error(event: string, error: unknown, fields?: Fields) {
    console.error(
      formatLog("error", event, { ...fields, ...errorFields(error) }),
    );
  },
};
