// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import { describe, expect, it } from "vitest";
import { averageStars, isValidStars, ratingsLabel } from "./ratings";

describe("ratings", () => {
  it("accepts 1 to 5 whole stars", () => {
    expect([1, 5].every(isValidStars)).toBe(true);
    expect([0, 6, 2.5, "3", null].some(isValidStars)).toBe(false);
  });
  it("averages to one decimal place", () => {
    expect(averageStars([5, 4, 4])).toBe(4.3);
    expect(averageStars([])).toBeNull();
  });
  it("labels counts", () => {
    expect(ratingsLabel(1)).toBe("1 rating");
    expect(ratingsLabel(42)).toBe("42 ratings");
  });
});
