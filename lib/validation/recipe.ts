// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

// Reads and checks the create / edit recipe form

import type { IngredientLine } from "@/lib/format";
import { cleanDietary } from "@/lib/recipes/dietary";
import { RECIPE_UNITS } from "@/lib/units";

export type RecipeInput = {
  title: string;
  description: string;
  tribeSlug: string;
  prepMinutes: number | null;
  cookMinutes: number | null;
  servings: number | null;
  isPublic: boolean;
  dietary: string[];
  ingredients: IngredientLine[];
  steps: string[];
};

export type RecipeErrors = Partial<
  Record<
    | "title"
    | "description"
    | "tribe"
    | "prepMinutes"
    | "cookMinutes"
    | "servings"
    | "ingredients"
    | "steps"
    | "photos",
    string
  >
>;

function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function texts(formData: FormData, name: string): string[] {
  return formData
    .getAll(name)
    .map((value) => (typeof value === "string" ? value.trim() : ""));
}

// A whole number in range, null when empty, or "invalid"
function wholeNumber(raw: string, max: number): number | null | "invalid" {
  if (!raw) return null;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 0 || value > max) return "invalid";
  return value;
}

export function parseRecipeForm(formData: FormData): {
  input: RecipeInput;
  errors: RecipeErrors;
} {
  const errors: RecipeErrors = {};

  const title = text(formData, "title");
  if (!title) errors.title = "Give your recipe a name";
  else if (title.length > 100)
    errors.title = "Keep the name under 100 characters";

  const description = text(formData, "description");
  if (description.length > 1000) {
    errors.description = "Keep the description under 1000 characters";
  }

  const tribeSlug = text(formData, "tribe");
  if (!tribeSlug) errors.tribe = "Choose which tribe this dish comes from";

  const prep = wholeNumber(text(formData, "prepMinutes"), 1440);
  if (prep === "invalid") errors.prepMinutes = "Minutes, from 0 to 1440";
  const cook = wholeNumber(text(formData, "cookMinutes"), 1440);
  if (cook === "invalid") errors.cookMinutes = "Minutes, from 0 to 1440";
  const servings = wholeNumber(text(formData, "servings"), 100);
  if (servings === "invalid") errors.servings = "A number from 1 to 100";

  // Ingredient rows arrive as three lists in the same order
  const names = texts(formData, "ingredientName");
  const quantities = texts(formData, "ingredientQuantity");
  const units = texts(formData, "ingredientUnit");
  const ingredients: IngredientLine[] = [];
  names.forEach((name, index) => {
    if (!name) return; // skip empty rows
    const rawQuantity = quantities[index] ?? "";
    const quantity = rawQuantity === "" ? null : Number(rawQuantity);
    const unit = units[index] || null;
    if (quantity !== null && (!Number.isFinite(quantity) || quantity <= 0)) {
      errors.ingredients = `Check the amount for "${name}"`;
    }
    if (unit && !RECIPE_UNITS.includes(unit)) {
      errors.ingredients = `Pick a unit from the list for "${name}"`;
    }
    ingredients.push({ name, quantity, unit });
  });
  if (ingredients.length === 0) {
    errors.ingredients ??= "Add at least one ingredient";
  }

  const steps = texts(formData, "step").filter(Boolean);
  if (steps.length === 0) errors.steps = "Add at least one step";

  return {
    input: {
      title,
      description,
      tribeSlug,
      prepMinutes: prep === "invalid" ? null : prep,
      cookMinutes: cook === "invalid" ? null : cook,
      servings: servings === "invalid" || servings === 0 ? null : servings,
      isPublic: text(formData, "visibility") !== "private",
      dietary: cleanDietary(texts(formData, "dietary")),
      ingredients,
      steps,
    },
    errors,
  };
}
