// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

"use server";

// Create, edit and delete your own recipes

import { redirect } from "next/navigation";
import { log } from "@/lib/log";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import {
  checkImage,
  hasFile,
  MAX_RECIPE_PHOTOS,
  saveImage,
} from "@/lib/uploads";
import { parseRecipeForm, type RecipeErrors } from "@/lib/validation/recipe";

export type RecipeFormState = { errors?: RecipeErrors };

// recipeId is null for a new recipe
export async function saveRecipe(
  recipeId: string | null,
  _state: RecipeFormState,
  formData: FormData,
): Promise<RecipeFormState> {
  const user = await requireUser(
    recipeId ? `/recipes/${recipeId}/edit` : "/recipes/new",
  );

  const { input, errors } = parseRecipeForm(formData);

  const tribe = input.tribeSlug
    ? await prisma.tribe.findUnique({ where: { slug: input.tribeSlug } })
    : null;

  if (input.tribeSlug && !tribe) {
    errors.tribe = "Choose a tribe from the list";
  }

  // Photos already on the recipe that the person kept, then new uploads
  const existing = recipeId
    ? await prisma.recipe.findUnique({
        where: { id: recipeId },
        select: {
          authorId: true,
          photos: { orderBy: { position: "asc" } },
        },
      })
    : null;

  if (recipeId && (!existing || existing.authorId !== user.id)) {
    log.warn("recipe.edit_refused", { recipeId, userId: user.id });
    throw new Error("You can only edit your own recipes");
  }

  const keep = new Set(formData.getAll("keepPhoto").map(String));

  const kept = (existing?.photos ?? [])
    .map((photo) => photo.url)
    .filter((url) => keep.has(url));

  const uploads = formData.getAll("photos").filter(hasFile);

  for (const file of uploads) {
    const problem = checkImage(file);
    if (problem) errors.photos = problem;
  }

  if (kept.length + uploads.length > MAX_RECIPE_PHOTOS) {
    errors.photos = `Up to ${MAX_RECIPE_PHOTOS} photos`;
  }

  if (Object.keys(errors).length > 0 || !tribe) {
    return { errors };
  }

  let newUrls: string[];
  try {
    newUrls = await Promise.all(
      uploads.map((file) => saveImage(file, "recipes")),
    );
  } catch (error) {
    log.error("upload.failed", error, { userId: user.id, folder: "recipes" });
    return {
      errors: { photos: "Your photos couldn't be uploaded. Try again." },
    };
  }

  const photoUrls = [...kept, ...newUrls];

  const data = {
    title: input.title,
    description: input.description || null,
    prepMinutes: input.prepMinutes,
    cookMinutes: input.cookMinutes,
    servings: input.servings,
    isPublic: input.isPublic,
    dietary: input.dietary,
    tribe: { connect: { id: tribe.id } },
  };

  // Lists are replaced in full, so the order on the form is the order saved
  const lists = {
    photos: {
      create: photoUrls.map((url, position) => ({ url, position })),
    },
    ingredients: {
      create: input.ingredients.map((ingredient, position) => ({
        position,
        ...ingredient,
      })),
    },
    steps: {
      create: input.steps.map((instruction, position) => ({
        position,
        instruction,
      })),
    },
  };

  let id = recipeId;

  if (recipeId) {
    await prisma.$transaction([
      prisma.photo.deleteMany({ where: { recipeId } }),
      prisma.ingredient.deleteMany({ where: { recipeId } }),
      prisma.step.deleteMany({ where: { recipeId } }),
      prisma.recipe.update({
        where: { id: recipeId },
        data: { ...data, ...lists },
      }),
    ]);
  } else {
    const created = await prisma.recipe.create({
      data: {
        ...data,
        ...lists,
        author: { connect: { id: user.id } },
      },
      select: { id: true },
    });

    id = created.id;
  }

  log.info(recipeId ? "recipe.updated" : "recipe.created", {
    recipeId: id,
    userId: user.id,
    isPublic: input.isPublic,
    photos: photoUrls.length,
  });

  redirect(`/recipes/${id}`);
}

// Delete a recipe only if it belongs to the logged-in user
export async function deleteRecipe(recipeId: string): Promise<never> {
  const user = await requireUser(`/recipes/${recipeId}`);

  const recipe = await prisma.recipe.findUnique({
    where: { id: recipeId },
    select: { authorId: true },
  });

  if (!recipe) {
    log.warn("recipe.delete_refused", { recipeId, userId: user.id });
    throw new Error("Recipe not found");
  }

  if (recipe.authorId !== user.id) {
    log.warn("recipe.delete_refused", { recipeId, userId: user.id });
    throw new Error("You can only delete your own recipes");
  }

  await prisma.recipe.delete({
    where: { id: recipeId },
  });

  log.info("recipe.deleted", { recipeId, userId: user.id });

  redirect("/kitchen");
}
