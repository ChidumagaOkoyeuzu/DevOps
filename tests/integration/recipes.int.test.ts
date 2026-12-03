// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

// Recipes against a real database: create, privacy, edit and delete permissions

import { beforeEach, describe, expect, it, vi } from "vitest";
import { deleteRecipe, saveRecipe } from "@/app/actions/recipes";
import { getKitchen, getTribe } from "@/lib/kitchen";
import { prisma } from "@/lib/prisma";
import { parseBrowseParams, searchRecipes } from "@/lib/recipes/browse";
import { getPublicRecipes, getRecipeForViewer } from "@/lib/recipes/recipes";
import { makeTribe, makeUser, recipeForm, resetDatabase } from "./helpers";

// Who's "logged in" for each test
const login = vi.hoisted(() => ({ userId: "amara" }));
vi.mock("@/lib/session", () => ({
  requireUser: async () => ({ id: login.userId }),
  getCurrentUser: async () => ({ id: login.userId }),
}));
// Like the real redirect(), this stops the action, so we can see where it went
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`REDIRECT:${to}`);
  },
}));

// Runs the action as the browser would and returns the address it went to
async function save(recipeId: string | null, form: FormData) {
  try {
    const state = await saveRecipe(recipeId, {}, form);
    return { state };
  } catch (error) {
    const message = (error as Error).message;
    if (!message.startsWith("REDIRECT:")) throw error;
    return { to: message.slice("REDIRECT:".length) };
  }
}

beforeEach(async () => {
  await resetDatabase();
  await makeTribe();
  await makeUser("amara");
  await makeUser("chidi");
  login.userId = "amara";
});

describe("creating a recipe", () => {
  it("saves it for the logged-in cook, in order, and opens it", async () => {
    const { to } = await save(null, recipeForm({ dietary: "nut-free" }));
    const recipe = await prisma.recipe.findFirstOrThrow({
      include: { ingredients: true, steps: true },
    });
    expect(to).toBe(`/recipes/${recipe.id}`);
    expect(recipe.authorId).toBe("amara");
    expect(recipe.dietary).toEqual(["nut-free"]);
    expect(
      recipe.ingredients
        .sort((a, b) => a.position - b.position)
        .map((i) => i.name),
    ).toEqual(["ground egusi", "palm oil"]);
    expect(recipe.steps).toHaveLength(2);
  });

  it("saves nothing and explains when the form is wrong", async () => {
    const { state } = await save(null, recipeForm({ title: "" }));
    expect(state?.errors?.title).toBeTruthy();
    expect(await prisma.recipe.count()).toBe(0);
  });
});

describe("private recipes", () => {
  it("only the author can see a private recipe, anywhere", async () => {
    await save(
      null,
      recipeForm({ title: "Secret stew", visibility: "private" }),
    );
    const { id } = await prisma.recipe.findFirstOrThrow();

    expect(await getRecipeForViewer(id, "amara")).not.toBeNull();
    expect(await getRecipeForViewer(id, "chidi")).toBeNull();
    expect(await getRecipeForViewer(id, null)).toBeNull();

    expect(await getPublicRecipes()).toHaveLength(0);
    expect((await getTribe("yoruba"))?.recipes).toHaveLength(0);
    expect((await searchRecipes(parseBrowseParams({ q: "stew" }))).total).toBe(
      0,
    );
    expect((await getKitchen("amara")).recipes).toHaveLength(1);
  });

  it("search finds public recipes by ingredient", async () => {
    await save(null, recipeForm());
    const found = await searchRecipes(parseBrowseParams({ q: "EGUSI" }));
    expect(found.items.map((r) => r.title)).toEqual(["Egusi soup"]);
  });
});

describe("editing and deleting", () => {
  it("the author can edit, and the lists are replaced", async () => {
    await save(null, recipeForm());
    const { id } = await prisma.recipe.findFirstOrThrow();
    await save(id, recipeForm({ title: "Egusi soup (my way)" }));
    const recipe = await prisma.recipe.findUniqueOrThrow({
      where: { id },
      include: { ingredients: true },
    });
    expect(recipe.title).toBe("Egusi soup (my way)");
    expect(recipe.ingredients).toHaveLength(2); // not 4
  });

  it("someone else can't edit or delete it", async () => {
    await save(null, recipeForm());
    const { id } = await prisma.recipe.findFirstOrThrow();
    login.userId = "chidi";
    await expect(save(id, recipeForm({ title: "Mine now" }))).rejects.toThrow(
      /your own/,
    );
    await expect(deleteRecipe(id)).rejects.toThrow(/your own/);
    expect(
      (await prisma.recipe.findUniqueOrThrow({ where: { id } })).title,
    ).toBe("Egusi soup");
  });

  it("the author can delete it, with its ingredients and steps", async () => {
    await save(null, recipeForm());
    const { id } = await prisma.recipe.findFirstOrThrow();
    await expect(deleteRecipe(id)).rejects.toThrow("REDIRECT:/kitchen");
    expect(await prisma.recipe.count()).toBe(0);
    expect(await prisma.ingredient.count()).toBe(0);
    expect(await prisma.step.count()).toBe(0);
  });
});
