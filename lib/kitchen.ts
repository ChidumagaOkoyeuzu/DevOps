// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

// Queries for tribes, profiles, My kitchen and the recipe form

import { prisma } from "@/lib/prisma";
import { getRecipeSummaries } from "@/lib/recipes/recipes";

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
