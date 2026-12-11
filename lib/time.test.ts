// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import { describe, expect, it } from "vitest";
import { timeAgo } from "./time";

describe("timeAgo", () => {
  const now = new Date("2026-11-25T12:00:00Z");
  const ago = (ms: number) => timeAgo(new Date(now.getTime() - ms), now);
  it("says how long ago in plain words", () => {
    expect(ago(10_000)).toBe("just now");
    expect(ago(60_000)).toBe("1 minute ago");
    expect(ago(5 * 3_600_000)).toBe("5 hours ago");
    expect(ago(3 * 86_400_000)).toBe("3 days ago");
    expect(ago(14 * 86_400_000)).toBe("2 weeks ago");
  });
  it("gives the date for older things", () => {
    expect(timeAgo(new Date("2026-01-02T12:00:00Z"), now)).toBe("2 Jan 2026");
  });
});
