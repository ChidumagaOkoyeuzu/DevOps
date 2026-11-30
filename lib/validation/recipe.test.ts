// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import { describe, expect, it } from "vitest";
import { parseRecipeForm } from "./recipe";

function form(fields: [string, string][]): FormData {
  const data = new FormData();
  for (const [name, value] of fields) data.append(name, value);
  return data;
}

const good: [string, string][] = [
  ["title", " Egusi soup "],
  ["description", "Thick and rich"],
  ["tribe", "yoruba"],
  ["prepMinutes", "20"],
  ["cookMinutes", "45"],
  ["servings", "4"],
  ["visibility", "private"],
  ["dietary", "high-protein"],
  ["dietary", "gluten-free"],
  ["ingredientQuantity", "200"],
  ["ingredientUnit", "g"],
  ["ingredientName", "ground egusi"],
  ["ingredientQuantity", ""],
  ["ingredientUnit", ""],
  ["ingredientName", "salt, to taste"],
  ["ingredientQuantity", ""],
  ["ingredientUnit", ""],
  ["ingredientName", ""],
  ["step", "Fry the egusi"],
  ["step", ""],
];

describe("parseRecipeForm", () => {
  it("reads a good recipe", () => {
    const { input, errors } = parseRecipeForm(form(good));
    expect(errors).toEqual({});
    expect(input).toEqual({
      title: "Egusi soup",
      description: "Thick and rich",
      tribeSlug: "yoruba",
      prepMinutes: 20,
      cookMinutes: 45,
      servings: 4,
      isPublic: false,
      dietary: ["gluten-free", "high-protein"],
      ingredients: [
        { name: "ground egusi", quantity: 200, unit: "g" },
        { name: "salt, to taste", quantity: null, unit: null },
      ],
      steps: ["Fry the egusi"],
    });
  });

  it("explains what's missing", () => {
    const { errors } = parseRecipeForm(form([]));
    expect(Object.keys(errors).sort()).toEqual([
      "ingredients",
      "steps",
      "title",
      "tribe",
    ]);
  });

  it("rejects bad numbers and units", () => {
    const { errors, input } = parseRecipeForm(
      form([
        ["title", "x".repeat(101)],
        ["prepMinutes", "-5"],
        ["cookMinutes", "abc"],
        ["servings", "1.5"],
        ["ingredientQuantity", "0"],
        ["ingredientUnit", "bucket"],
        ["ingredientName", "rice"],
      ]),
    );
    expect(errors.title).toMatch(/100/);
    expect(errors.prepMinutes).toBeDefined();
    expect(errors.cookMinutes).toBeDefined();
    expect(errors.servings).toBeDefined();
    expect(errors.ingredients).toMatch(/unit/);
    expect(input.prepMinutes).toBeNull();
    expect(input.isPublic).toBe(true);
  });

  it("flags a long description", () => {
    const { errors } = parseRecipeForm(
      form([["description", "a".repeat(1001)]]),
    );
    expect(errors.description).toBeDefined();
  });

  it("is public unless Private is chosen", () => {
    const publicForm = good.filter(([name]) => name !== "visibility");
    expect(parseRecipeForm(form(publicForm)).input.isPublic).toBe(true);
    expect(parseRecipeForm(form(good)).input.isPublic).toBe(false);
  });
});
