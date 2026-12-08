// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

"use server";

// Likes, saves, ratings and comments. Every action checks who's logged in,
// because anyone can send a request straight to a server action.

import { refresh } from "next/cache";
import { prisma } from "@/lib/prisma";
import { isValidStars } from "@/lib/ratings";
import { canView } from "@/lib/recipes/recipes";
import { requireUser } from "@/lib/session";

// The recipe if this person may see it, otherwise an error
async function viewableRecipe(recipeId: string, userId: string) {
  const recipe = await prisma.recipe.findUnique({
    where: { id: recipeId },
    select: { id: true, isPublic: true, authorId: true },
  });

  if (!recipe || !canView(recipe, userId)) {
    throw new Error("Recipe not found");
  }

  return recipe;
}

export async function toggleLike(recipeId: string) {
  const user = await requireUser(`/recipes/${recipeId}`);
  await viewableRecipe(recipeId, user.id);

  const key = { userId_recipeId: { userId: user.id, recipeId } };
  const existing = await prisma.like.findUnique({ where: key });

  if (existing) {
    await prisma.like.delete({ where: key });
  } else {
    await prisma.like.create({ data: { userId: user.id, recipeId } });
  }

  refresh();
}

export async function toggleSave(recipeId: string) {
  const user = await requireUser(`/recipes/${recipeId}`);
  await viewableRecipe(recipeId, user.id);

  const key = { userId_recipeId: { userId: user.id, recipeId } };
  const existing = await prisma.favourite.findUnique({ where: key });

  if (existing) {
    await prisma.favourite.delete({ where: key });
  } else {
    await prisma.favourite.create({ data: { userId: user.id, recipeId } });
  }

  refresh();
}

export async function rateRecipe(recipeId: string, stars: number) {
  const user = await requireUser(`/recipes/${recipeId}`);

  if (!isValidStars(stars)) {
    throw new Error("Stars must be 1 to 5");
  }

  await viewableRecipe(recipeId, user.id);

  await prisma.rating.upsert({
    where: {
      userId_recipeId: { userId: user.id, recipeId },
    },
    update: { stars },
    create: { userId: user.id, recipeId, stars },
  });

  refresh();
}

export type CommentState = { error?: string; done?: number };

function commentBody(formData: FormData): string | { error: string } {
  const body = String(formData.get("body") ?? "").trim();
  if (!body) return { error: "Write something first" };
  if (body.length > 1000) return { error: "Keep it under 1000 characters" };
  return body;
}

export async function addComment(
  recipeId: string,
  _state: CommentState,
  formData: FormData,
): Promise<CommentState> {
  const user = await requireUser(`/recipes/${recipeId}#comments`);
  const body = commentBody(formData);
  if (typeof body !== "string") return body;
  await viewableRecipe(recipeId, user.id);
  await prisma.comment.create({ data: { recipeId, userId: user.id, body } });
  refresh();
  return { done: Date.now() }; // tells the form to clear
}

// Only the person who wrote a comment can change or delete it
async function ownComment(commentId: string) {
  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    select: { userId: true, recipeId: true },
  });
  if (!comment) throw new Error("Comment not found");
  const user = await requireUser(`/recipes/${comment.recipeId}#comments`);
  if (comment.userId !== user.id) throw new Error("Not your comment");
  return comment;
}

export async function updateComment(
  commentId: string,
  _state: CommentState,
  formData: FormData,
): Promise<CommentState> {
  const body = commentBody(formData);
  if (typeof body !== "string") return body;
  await ownComment(commentId);
  await prisma.comment.update({ where: { id: commentId }, data: { body } });
  refresh();
  return { done: Date.now() };
}

export async function deleteComment(commentId: string) {
  await ownComment(commentId);
  await prisma.comment.delete({ where: { id: commentId } });
  refresh();
}
