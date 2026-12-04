// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

// Likes and saves against a real database

import { beforeEach, describe, expect, it, vi } from "vitest";
import { toggleLike, toggleSave } from "@/app/actions/social";
import { getKitchen } from "@/lib/kitchen";
import { prisma } from "@/lib/prisma";
import { getRecipeForViewer } from "@/lib/recipes/recipes";
import { makeTribe, makeUser, resetDatabase } from "./helpers";

// Who's "logged in" for each test
const login = vi.hoisted(() => ({ userId: "amara" }));
vi.mock("@/lib/session", () => ({
  requireUser: async () => ({ id: login.userId }),
  getCurrentUser: async () => ({ id: login.userId }),
}));
// refresh() only works inside a real request; here it does nothing
vi.mock("next/cache", () => ({ refresh: () => {} }));

async function makeRecipe(authorId: string, isPublic = true) {
  return prisma.recipe.create({
    data: {
      title: "Egusi soup",
      isPublic,
      author: { connect: { id: authorId } },
      tribe: { connect: { slug: "yoruba" } },
    },
  });
}

beforeEach(async () => {
  await resetDatabase();
  await makeTribe();
  await makeUser("amara");
  await makeUser("chidi");
  login.userId = "chidi";
});

describe("likes", () => {
  it("likes, then unlikes on the second click", async () => {
    const recipe = await makeRecipe("amara");
    await toggleLike(recipe.id);
    let seen = await getRecipeForViewer(recipe.id, "chidi");
    expect(seen?.likeCount).toBe(1);
    expect(seen?.viewerLiked).toBe(true);

    await toggleLike(recipe.id);
    seen = await getRecipeForViewer(recipe.id, "chidi");
    expect(seen?.likeCount).toBe(0);
    expect(seen?.viewerLiked).toBe(false);
  });

  it("refuses a private recipe that isn't yours", async () => {
    const recipe = await makeRecipe("amara", false);
    await expect(toggleLike(recipe.id)).rejects.toThrow("Recipe not found");
    expect(await prisma.like.count()).toBe(0);
  });
});

describe("saves", () => {
  it("adds the recipe to My kitchen, and removes it again", async () => {
    const recipe = await makeRecipe("amara");
    await toggleSave(recipe.id);
    expect((await getKitchen("chidi")).saved.map((r) => r.id)).toEqual([
      recipe.id,
    ]);

    await toggleSave(recipe.id);
    expect((await getKitchen("chidi")).saved).toEqual([]);
  });
});
