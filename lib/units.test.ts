// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import { describe, expect, it } from "vitest";
import { inUnits, isUnits, RECIPE_UNITS } from "./units";

describe("units", () => {
  it("lists the units an author can pick", () => {
    expect(RECIPE_UNITS).toContain("g");
    expect(RECIPE_UNITS).toContain("tbsp");
  });

  it("checks the preference", () => {
    expect(isUnits("metric")).toBe(true);
    expect(isUnits("stone")).toBe(false);
  });

  it("leaves metric and spoons alone", () => {
    const rice = { quantity: 500, unit: "g", name: "rice" };
    expect(inUnits(rice, "metric")).toBe(rice);
    const salt = { quantity: 1, unit: "tsp", name: "salt" };
    expect(inUnits(salt, "imperial")).toBe(salt);
    const onion = { quantity: 2, unit: null, name: "onions" };
    expect(inUnits(onion, "imperial")).toBe(onion);
  });

  it("converts to imperial with friendly numbers", () => {
    expect(
      inUnits({ quantity: 500, unit: "g", name: "rice" }, "imperial"),
    ).toEqual({ quantity: 18, unit: "oz", name: "rice" });
    expect(
      inUnits({ quantity: 80, unit: "ml", name: "oil" }, "imperial").quantity,
    ).toBe(2.5);
    expect(
      inUnits({ quantity: 1, unit: "kg", name: "beef" }, "imperial"),
    ).toMatchObject({ quantity: 2, unit: "lb" });
  });
});
