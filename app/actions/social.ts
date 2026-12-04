// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

"use server";

// Likes and saves. Every action checks who's logged in,
// because anyone can send a request straight to a server action.

import { refresh } from "next/cache";
import { prisma } from "@/lib/prisma";
import { canView } from "@/lib/recipes/recipes";
import { requireUser } from "@/lib/session";

// The recipe if this person may see it, otherwise an error
async function viewableRecipe(recipeId: string, userId: string) {
  const recipe = await prisma.recipe.findUnique({
    where: { id: recipeId },
    select: { id: true, isPublic: true, authorId: true },
  });
  if (!recipe || !canView(recipe, userId)) throw new Error("Recipe not found");
  return recipe;
}

export async function toggleLike(recipeId: string) {
  const user = await requireUser(`/recipes/${recipeId}`);
  await viewableRecipe(recipeId, user.id);
  const key = { userId_recipeId: { userId: user.id, recipeId } };
  const existing = await prisma.like.findUnique({ where: key });
  if (existing) await prisma.like.delete({ where: key });
  else await prisma.like.create({ data: { userId: user.id, recipeId } });
  refresh();
}

export async function toggleSave(recipeId: string) {
  const user = await requireUser(`/recipes/${recipeId}`);
  await viewableRecipe(recipeId, user.id);
  const key = { userId_recipeId: { userId: user.id, recipeId } };
  const existing = await prisma.favourite.findUnique({ where: key });
  if (existing) await prisma.favourite.delete({ where: key });
  else await prisma.favourite.create({ data: { userId: user.id, recipeId } });
  refresh();
}
