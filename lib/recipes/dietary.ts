// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

// The dietary tags a recipe can have, in the order they're shown
export const DIETARY_TAGS = [
  { slug: "vegetarian", label: "Vegetarian" },
  { slug: "gluten-free", label: "Gluten-free" },
  { slug: "dairy-free", label: "Dairy-free" },
  { slug: "nut-free", label: "Nut-free" },
  { slug: "egg-free", label: "Egg-free" },
  { slug: "high-protein", label: "High-protein" },
] as const;

export type DietarySlug = (typeof DIETARY_TAGS)[number]["slug"];

export function isDietarySlug(value: string): value is DietarySlug {
  return DIETARY_TAGS.some((tag) => tag.slug === value);
}

// The label to show for a tag, e.g. "gluten-free" → "Gluten-free"
export function dietaryLabel(slug: string): string {
  return DIETARY_TAGS.find((tag) => tag.slug === slug)?.label ?? slug;
}

// Keeps only known tags, once each, in the standard order
export function cleanDietary(values: string[]): DietarySlug[] {
  return DIETARY_TAGS.map((tag) => tag.slug).filter((slug) =>
    values.includes(slug),
  );
}
