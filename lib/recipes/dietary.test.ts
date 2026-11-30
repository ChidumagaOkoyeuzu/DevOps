// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import { describe, expect, it } from "vitest";
import { cleanDietary, dietaryLabel, isDietarySlug } from "./dietary";

describe("dietary tags", () => {
  it("knows the tags", () => {
    expect(isDietarySlug("vegetarian")).toBe(true);
    expect(isDietarySlug("carnivore")).toBe(false);
    expect(dietaryLabel("gluten-free")).toBe("Gluten-free");
    expect(dietaryLabel("other")).toBe("other");
  });

  it("cleans a list into the standard order, once each", () => {
    expect(
      cleanDietary(["nut-free", "junk", "vegetarian", "nut-free"]),
    ).toEqual(["vegetarian", "nut-free"]);
  });
});
