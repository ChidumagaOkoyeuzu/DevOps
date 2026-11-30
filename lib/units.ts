// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import type { IngredientLine } from "@/lib/format";

export type Units = "metric" | "imperial";

// Units a recipe author can pick (spoons and cups are the same in both systems)
export const RECIPE_UNITS = ["g", "kg", "ml", "l", "tsp", "tbsp", "cup"];

export function isUnits(value: unknown): value is Units {
  return value === "metric" || value === "imperial";
}

// metric unit → [imperial unit, how many imperial units in one metric unit]
const TO_IMPERIAL: Record<string, [string, number]> = {
  g: ["oz", 1 / 28.35],
  kg: ["lb", 2.205],
  ml: ["fl oz", 1 / 29.57],
  l: ["pints", 1.76],
};

// Rounds to something a cook can measure: halves under 10, whole numbers above
function friendly(amount: number): number {
  if (amount < 10) return Math.max(0.5, Math.round(amount * 2) / 2);
  return Math.round(amount);
}

// Shows an ingredient in the units the person picked in their preferences
export function inUnits(line: IngredientLine, units: Units): IngredientLine {
  if (units === "metric" || line.quantity === null || !line.unit) return line;
  const conversion = TO_IMPERIAL[line.unit];
  if (!conversion) return line;
  const [unit, factor] = conversion;
  return { ...line, quantity: friendly(line.quantity * factor), unit };
}
