// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)
// Recipe queries. Pages import these instead of calling Prisma directly,
// so the rules (like "only public recipes") live in one place.

import type { Prisma } from "@/app/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { totalMinutes, type IngredientLine } from "@/lib/format";
import { averageStars } from "@/lib/ratings";

// What a recipe card needs
export type RecipeSummary = {
  id: string;
  title: string;
  tribeName: string;
  tribeSlug: string;
  authorUsername: string;
  authorName: string;
  photoUrl: string | null;
  totalMinutes: number | null;
  isPublic: boolean;
  createdAt: Date;
  averageRating: number | null;
  ratingCount: number;
  likeCount: number;
};

// The columns a card needs, shared by every list of recipes
export const SUMMARY_SELECT = {
  id: true,
  title: true,
  prepMinutes: true,
  cookMinutes: true,
  isPublic: true,
  createdAt: true,
  tribe: { select: { name: true, slug: true } },
  author: {
    select: {
      username: true,
      firstName: true,
      lastName: true,
    },
  },
  photos: {
    orderBy: { position: "asc" },
    take: 1,
    select: { url: true },
  },
  ratings: { select: { stars: true } },
  _count: { select: { likes: true } },
} satisfies Prisma.RecipeSelect;

type SummaryRow = {
  id: string;
  title: string;
  prepMinutes: number | null;
  cookMinutes: number | null;
  isPublic?: boolean;
  createdAt?: Date;
  tribe: { name: string; slug: string };
  author: {
    username: string | null;
    firstName?: string | null;
    lastName?: string | null;
  };
  photos: { url: string }[];
  ratings?: { stars: number }[];
  _count?: { likes: number };
};

// "Amara Okafor", falling back to the username
export function displayName(person: {
  firstName?: string | null;
  lastName?: string | null;
  username?: string | null;
}): string {
  const name = [person.firstName, person.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();

  return name || person.username || "Naija Kitchen cook";
}

// Turns a database row into card data
export function toSummary(row: SummaryRow): RecipeSummary {
  const stars = (row.ratings ?? []).map((rating) => rating.stars);

  return {
    id: row.id,
    title: row.title,
    tribeName: row.tribe.name,
    tribeSlug: row.tribe.slug,
    authorUsername: row.author.username ?? "",
    authorName: displayName(row.author),
    photoUrl: row.photos[0]?.url ?? null,
    totalMinutes: totalMinutes(row.prepMinutes, row.cookMinutes),
    isPublic: row.isPublic ?? true,
    createdAt: row.createdAt ?? new Date(0),
    averageRating: averageStars(stars),
    ratingCount: stars.length,
    likeCount: row._count?.likes ?? 0,
  };
}

// Recipes matching a filter, newest first
export async function getRecipeSummaries(
  where: Prisma.RecipeWhereInput,
  take?: number,
): Promise<RecipeSummary[]> {
  const rows = await prisma.recipe.findMany({
    where,
    orderBy: { createdAt: "desc" },
    select: SUMMARY_SELECT,
    take,
  });

  return rows.map(toSummary);
}

// Every public recipe, newest first
export async function getPublicRecipes(): Promise<RecipeSummary[]> {
  return getRecipeSummaries({ isPublic: true });
}

export type RecipeComment = {
  id: string;
  body: string;
  createdAt: Date;
  edited: boolean;
  authorName: string;
  authorUsername: string | null;
  authorImage: string | null;
  isOwn: boolean;
};

// Everything the recipe page shows
export type RecipeDetail = {
  id: string;
  title: string;
  description: string | null;
  isPublic: boolean;
  isOwn: boolean;
  prepMinutes: number | null;
  cookMinutes: number | null;
  servings: number | null;
  tribeName: string;
  tribeSlug: string;
  authorUsername: string;
  authorName: string;
  authorImage: string | null;
  photos: { url: string }[];
  ingredients: IngredientLine[];
  steps: string[];
  dietary: string[];
  averageRating: number | null;
  ratingCount: number;
  viewerStars: number | null;
  likeCount: number;
  viewerLiked: boolean; // the viewer has liked it
  viewerSaved: boolean; // the viewer has saved it to My kitchen
  comments: RecipeComment[]; // newest first
};

// Public recipes are for everyone; private ones only for the person who wrote them
export function canView(
  recipe: { isPublic: boolean; authorId: string },
  viewerId: string | null,
): boolean {
  return recipe.isPublic || recipe.authorId === viewerId;
}

// A viewer id that matches nobody, for guests
const NOBODY = "__guest__";

// One recipe, or null if it doesn't exist or this viewer isn't allowed to see it
export async function getRecipeForViewer(
  id: string,
  viewerId: string | null,
): Promise<RecipeDetail | null> {
  const viewer = viewerId ?? NOBODY;

  const recipe = await prisma.recipe.findUnique({
    where: { id },
    include: {
      tribe: { select: { name: true, slug: true } },
      author: {
        select: {
          username: true,
          firstName: true,
          lastName: true,
          image: true,
        },
      },
      photos: {
        orderBy: { position: "asc" },
        select: { url: true },
      },
      ingredients: {
        orderBy: { position: "asc" },
      },
      steps: {
        orderBy: { position: "asc" },
      },
      ratings: { select: { stars: true, userId: true } },
      // Only this viewer's like and save, to know if the buttons are on
      likes: {
        where: { userId: viewer },
        select: { userId: true },
      },
      favourites: {
        where: { userId: viewer },
        select: { userId: true },
      },
      comments: {
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              firstName: true,
              lastName: true,
              image: true,
            },
          },
        },
      },
      _count: {
        select: { likes: true },
      },
    },
  });

  // Return the same result for missing and inaccessible recipes
  if (!recipe || !canView(recipe, viewerId)) {
    return null;
  }

  const ratings = recipe.ratings ?? [];

  return {
    id: recipe.id,
    title: recipe.title,
    description: recipe.description,
    isPublic: recipe.isPublic,
    isOwn: recipe.authorId === viewerId,
    prepMinutes: recipe.prepMinutes,
    cookMinutes: recipe.cookMinutes,
    servings: recipe.servings,
    tribeName: recipe.tribe.name,
    tribeSlug: recipe.tribe.slug,
    authorUsername: recipe.author.username ?? "",
    authorName: displayName(recipe.author),
    authorImage: recipe.author.image ?? null,
    photos: recipe.photos,

    // Convert Prisma Decimal quantities into regular JavaScript numbers
    ingredients: recipe.ingredients.map((ingredient) => ({
      quantity:
        ingredient.quantity === null ? null : Number(ingredient.quantity),
      unit: ingredient.unit,
      name: ingredient.name,
    })),

    // Return only the instruction text
    steps: recipe.steps.map((step) => step.instruction),

    // Return cleaned dietary labels
    dietary: recipe.dietary ?? [],

    averageRating: averageStars(ratings.map((rating) => rating.stars)),
    ratingCount: ratings.length,
    viewerStars:
      ratings.find((rating) => rating.userId === viewerId)?.stars ?? null,

    likeCount: recipe._count?.likes ?? 0,
    viewerLiked: (recipe.likes ?? []).length > 0,
    viewerSaved: (recipe.favourites ?? []).length > 0,
    comments: (recipe.comments ?? []).map((comment) => ({
      id: comment.id,
      body: comment.body,
      createdAt: comment.createdAt,
      // Saved more than a second after it was written means it was edited
      edited: comment.updatedAt.getTime() - comment.createdAt.getTime() > 1000,
      authorName: displayName(comment.user),
      authorUsername: comment.user.username,
      authorImage: comment.user.image,
      isOwn: comment.user.id === viewerId,
    })),
  };
}

// The browser tab title. Private or missing recipes just say "Recipe".
export async function getRecipeTabTitle(id: string): Promise<string> {
  const recipe = await prisma.recipe.findUnique({
    where: { id },
    select: { title: true, isPublic: true },
  });

  return recipe?.isPublic ? recipe.title : "Recipe";
}
