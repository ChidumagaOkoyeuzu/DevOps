// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

// Likes, saves, ratings and comments against a real database

import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  addComment,
  deleteComment,
  rateRecipe,
  toggleLike,
  toggleSave,
  updateComment,
} from "@/app/actions/social";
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

// A comment form as the browser sends it
function commentForm(body: string): FormData {
  const data = new FormData();
  data.append("body", body);
  return data;
}

describe("comments", () => {
  it("adds, edits and deletes your own comment", async () => {
    const recipe = await makeRecipe("amara");
    const added = await addComment(recipe.id, {}, commentForm("  Lovely  "));
    expect(added.done).toBeTruthy();
    const comment = await prisma.comment.findFirstOrThrow();
    expect(comment.body).toBe("Lovely");

    await updateComment(comment.id, {}, commentForm("Even better"));
    expect(
      (await prisma.comment.findUniqueOrThrow({ where: { id: comment.id } }))
        .body,
    ).toBe("Even better");

    await deleteComment(comment.id);
    expect(await prisma.comment.count()).toBe(0);
  });

  it("explains an empty or too long comment and saves nothing", async () => {
    const recipe = await makeRecipe("amara");
    expect((await addComment(recipe.id, {}, commentForm("  "))).error).toBe(
      "Write something first",
    );
    expect(
      (await addComment(recipe.id, {}, commentForm("x".repeat(1001)))).error,
    ).toBe("Keep it under 1000 characters");
    expect(await prisma.comment.count()).toBe(0);
  });

  it("won't let you change or delete someone else's comment", async () => {
    const recipe = await makeRecipe("amara");
    await addComment(recipe.id, {}, commentForm("Mine"));
    const comment = await prisma.comment.findFirstOrThrow();
    login.userId = "amara";
    await expect(
      updateComment(comment.id, {}, commentForm("Changed")),
    ).rejects.toThrow("Not your comment");
    await expect(deleteComment(comment.id)).rejects.toThrow("Not your comment");
    expect(await prisma.comment.count()).toBe(1);
  });
});

describe("ratings", () => {
  it("keeps one rating per person, and changes it", async () => {
    const recipe = await makeRecipe("amara");

    // Amara rates the recipe 4 stars.
    login.userId = "amara";
    await rateRecipe(recipe.id, 4);

    // Chidi rates it 5 stars.
    login.userId = "chidi";
    await rateRecipe(recipe.id, 5);

    // Amara changes her rating to 3 stars.
    login.userId = "amara";
    await rateRecipe(recipe.id, 3);

    const seen = await getRecipeForViewer(recipe.id, "chidi");

    expect(seen?.ratingCount).toBe(2);
    expect(seen?.averageRating).toBe(4);
    expect(seen?.viewerStars).toBe(5);
  });

  it("refuses anything but 1 to 5 whole stars", async () => {
    const recipe = await makeRecipe("amara");

    await expect(rateRecipe(recipe.id, 6)).rejects.toThrow("1 to 5");
    await expect(rateRecipe(recipe.id, 2.5)).rejects.toThrow("1 to 5");

    expect(await prisma.rating.count()).toBe(0);
  });
});
