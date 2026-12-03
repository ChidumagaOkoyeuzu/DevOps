// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

// Queries for tribes, profiles, My kitchen and the recipe form

import { type IngredientLine } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { DIETARY_TAGS } from "@/lib/recipes/dietary";
import {
  displayName,
  getRecipeSummaries,
  type RecipeSummary,
} from "@/lib/recipes/recipes";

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

export type ProfileSummary = {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  username: string | null;
  bio: string | null;
  image: string | null;
  theme: string;
  units: string;
};

export async function getProfileById(
  id: string,
): Promise<ProfileSummary | null> {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) return null;
  return {
    id: user.id,
    name: displayName(user),
    firstName: user.firstName,
    lastName: user.lastName,
    username: user.username,
    bio: user.bio,
    image: user.image,
    theme: user.theme,
    units: user.units,
  };
}

// Everything on My kitchen: your own recipes, public and private.
// Saved recipes and comments join this in Sprint 3.
export async function getKitchen(
  userId: string,
): Promise<{ recipes: RecipeSummary[] }> {
  const recipes = await getRecipeSummaries({ authorId: userId });
  return { recipes };
}

// What the recipe form starts with when editing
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

// A recipe ready to edit, or null if it's not this person's
export async function getRecipeForEdit(
  id: string,
  userId: string,
): Promise<RecipeFormDefaults | null> {
  const recipe = await prisma.recipe.findUnique({
    where: { id },
    include: {
      tribe: { select: { slug: true } },
      photos: { orderBy: { position: "asc" } },
      ingredients: { orderBy: { position: "asc" } },
      steps: { orderBy: { position: "asc" } },
    },
  });
  if (!recipe || recipe.authorId !== userId) return null;
  return {
    id: recipe.id,
    title: recipe.title,
    description: recipe.description ?? "",
    tribeSlug: recipe.tribe.slug,
    prepMinutes: recipe.prepMinutes,
    cookMinutes: recipe.cookMinutes,
    servings: recipe.servings,
    isPublic: recipe.isPublic,
    dietary: recipe.dietary,
    ingredients: recipe.ingredients.map((ingredient) => ({
      name: ingredient.name,
      quantity:
        ingredient.quantity === null ? null : Number(ingredient.quantity),
      unit: ingredient.unit,
    })),
    steps: recipe.steps.map((step) => step.instruction),
    photos: recipe.photos.map((photo) => photo.url),
  };
}

export type TribeCollection = TribeOption & {
  recipeCount: number;
  photoUrl: string | null;
};

// Each tribe with how many public recipes it has and one photo, for the home page.
// `avoid` skips photos already shown elsewhere on the page (e.g. the banner).
export async function getTribeCollections(
  avoid: string[] = [],
): Promise<TribeCollection[]> {
  const tribes = await prisma.tribe.findMany({
    orderBy: { name: "asc" },
    select: {
      slug: true,
      name: true,
      _count: { select: { recipes: { where: { isPublic: true } } } },
      recipes: {
        where: { isPublic: true, photos: { some: {} } },
        orderBy: { createdAt: "asc" },
        select: { photos: { orderBy: { position: "asc" }, take: 1 } },
      },
    },
  });
  return tribes.map((tribe) => {
    const photos = tribe.recipes.flatMap((recipe) =>
      recipe.photos.map((photo) => photo.url),
    );
    return {
      slug: tribe.slug,
      name: tribe.name,
      recipeCount: tribe._count.recipes,
      // The first photo not used elsewhere, or the first one if they all are
      photoUrl: photos.find((url) => !avoid.includes(url)) ?? photos[0] ?? null,
    };
  });
}

// The dietary tags at least one public recipe has, so the filter never
// offers a choice that would show no recipes
export async function getUsedDietaryTags(): Promise<string[]> {
  const rows = await prisma.recipe.findMany({
    where: { isPublic: true },
    select: { dietary: true },
  });
  const used = new Set(rows.flatMap((row) => row.dietary));
  return DIETARY_TAGS.map((tag) => tag.slug as string).filter((slug) =>
    used.has(slug),
  );
}
