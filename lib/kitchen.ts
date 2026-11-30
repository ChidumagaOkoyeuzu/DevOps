// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

// Queries for tribes, profiles, My kitchen and the recipe form

import { type IngredientLine } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { getRecipeSummaries } from "@/lib/recipes/recipes";

export type TribeOption = { slug: string; name: string };

// Every tribe, A to Z, for the recipe form's Tribe list
export async function getTribes(): Promise<
  (TribeOption & { description: string | null })[]
> {
  return prisma.tribe.findMany({
    orderBy: { name: "asc" },
    select: { slug: true, name: true, description: true },
  });
}

// A tribe and its public recipes, or null if there's no such tribe
export async function getTribe(slug: string) {
  const tribe = await prisma.tribe.findUnique({
    where: { slug },
    select: { name: true, slug: true, description: true },
  });
  if (!tribe) return null;
  const recipes = await getRecipeSummaries({
    isPublic: true,
    tribe: { slug },
  });
  return { ...tribe, recipes };
}

// What the recipe form starts with when editing (the Edit / delete card fills it in)
export type RecipeFormDefaults = {
  id: string;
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
  photos: string[];
};
