// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  canView,
  getPublicRecipes,
  getRecipeForViewer,
  getRecipeSummaries,
  getRecipeTabTitle,
  toSummary,
} from "./recipes";

// A pretend database, so these tests never touch a real one
const db = vi.hoisted(() => ({
  recipe: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
  },
}));

vi.mock("@/lib/prisma", () => ({ prisma: db }));

const row = {
  id: "r1",
  title: "Suya",
  prepMinutes: 80,
  cookMinutes: 10,
  tribe: { name: "Hausa", slug: "hausa" },
  author: { username: "naijakitchen" },
  photos: [{ url: "/images/recipes/suya.jpg" }],
};

beforeEach(() => vi.clearAllMocks());

describe("toSummary", () => {
  it("turns a database row into card data", () => {
    expect(toSummary(row)).toEqual({
      id: "r1",
      title: "Suya",
      tribeName: "Hausa",
      tribeSlug: "hausa",
      authorUsername: "naijakitchen",
      authorName: "naijakitchen",
      photoUrl: "/images/recipes/suya.jpg",
      totalMinutes: 90,
      isPublic: true,
      createdAt: new Date(0),
      averageRating: null,
      ratingCount: 0,
      likeCount: 0,
    });
  });

  it("adds up ratings and likes", () => {
    const summary = toSummary({
      ...row,
      ratings: [{ stars: 5 }, { stars: 4 }],
      _count: { likes: 3 },
    });

    expect(summary.averageRating).toBe(4.5);
    expect(summary.ratingCount).toBe(2);
    expect(summary.likeCount).toBe(3);
  });

  it("shows the cook's full name when there is one", () => {
    const named = {
      ...row,
      author: { username: "amara", firstName: "Amara", lastName: "Okafor" },
    };

    expect(toSummary(named).authorName).toBe("Amara Okafor");
  });

  it("copes with no photo", () => {
    expect(toSummary({ ...row, photos: [] }).photoUrl).toBeNull();
  });
});

describe("getPublicRecipes", () => {
  it("only asks for public recipes, newest first", async () => {
    db.recipe.findMany.mockResolvedValue([row]);

    const recipes = await getPublicRecipes();
    const query = db.recipe.findMany.mock.calls[0][0];

    expect(query.where).toEqual({ isPublic: true });
    expect(query.orderBy).toEqual({ createdAt: "desc" });
    expect(recipes).toEqual([toSummary(row)]);
  });
});

describe("getRecipeSummaries", () => {
  it("passes the filter and limit through", async () => {
    db.recipe.findMany.mockResolvedValue([]);

    await getRecipeSummaries({ tribe: { slug: "igbo" } }, 3);

    const query = db.recipe.findMany.mock.calls[0][0];

    expect(query.where).toEqual({ tribe: { slug: "igbo" } });
    expect(query.take).toBe(3);
  });
});

describe("canView", () => {
  const publicRecipe = { isPublic: true, authorId: "amara" };
  const privateRecipe = { isPublic: false, authorId: "amara" };

  it("shows public recipes to everyone", () => {
    expect(canView(publicRecipe, null)).toBe(true);
    expect(canView(publicRecipe, "someone-else")).toBe(true);
  });

  it("shows private recipes only to their author", () => {
    expect(canView(privateRecipe, "amara")).toBe(true);
    expect(canView(privateRecipe, "someone-else")).toBe(false);
    expect(canView(privateRecipe, null)).toBe(false);
  });
});

describe("getRecipeForViewer", () => {
  const recipe = {
    id: "r1",
    title: "Masa",
    description: "Rice cakes",
    isPublic: false,
    authorId: "amara",
    prepMinutes: 90,
    cookMinutes: 20,
    servings: 4,
    tribe: { name: "Hausa", slug: "hausa" },
    author: { username: "amaracooks" },
    photos: [{ url: "/images/recipes/masa.jpg" }],
    dietary: ["egg-free"],
    ingredients: [
      { quantity: "0.5", unit: "tsp", name: "salt" },
      { quantity: null, unit: null, name: "oil, for frying" },
    ],
    steps: [{ instruction: "Soak the rice" }, { instruction: "Blend it" }],
    likes: [{ userId: "amara" }],
    favourites: [],
    ratings: [
      { stars: 4, userId: "amara" },
      { stars: 5, userId: "funke" },
    ],
    _count: { likes: 3 },
  };

  it("returns null when the recipe doesn't exist", async () => {
    db.recipe.findUnique.mockResolvedValue(null);

    expect(await getRecipeForViewer("missing", null)).toBeNull();
  });

  it("hides a private recipe from other people", async () => {
    db.recipe.findUnique.mockResolvedValue(recipe);

    expect(await getRecipeForViewer("r1", null)).toBeNull();
    expect(await getRecipeForViewer("r1", "someone-else")).toBeNull();
  });

  it("shows a private recipe to its author, ready for the page", async () => {
    db.recipe.findUnique.mockResolvedValue(recipe);

    const result = await getRecipeForViewer("r1", "amara");

    expect(result?.title).toBe("Masa");

    expect(result?.ingredients).toEqual([
      { quantity: 0.5, unit: "tsp", name: "salt" },
      { quantity: null, unit: null, name: "oil, for frying" },
    ]);

    expect(result?.steps).toEqual(["Soak the rice", "Blend it"]);
    expect(result?.dietary).toEqual(["egg-free"]);
    expect(result?.isOwn).toBe(true);
    expect(result?.authorName).toBe("amaracooks");
    expect(result?.authorImage).toBeNull();

    expect(result?.likeCount).toBe(3);
    expect(result?.viewerLiked).toBe(true);
    expect(result?.viewerSaved).toBe(false);
    expect(result?.averageRating).toBe(4.5);
    expect(result?.ratingCount).toBe(2);
    expect(result?.viewerStars).toBe(4);
  });
});

describe("getRecipeForViewer for someone else", () => {
  it("marks a public recipe as not theirs", async () => {
    db.recipe.findUnique.mockResolvedValue({
      id: "r2",
      title: "Suya",
      description: null,
      isPublic: true,
      authorId: "amara",
      prepMinutes: null,
      cookMinutes: null,
      servings: null,
      tribe: { name: "Hausa", slug: "hausa" },
      author: { username: "amara" },
      photos: [],
      dietary: [],
      ingredients: [],
      steps: [],
      likes: [],
      favourites: [],
      ratings: [],
      _count: { likes: 0 },
    });

    expect((await getRecipeForViewer("r2", "chidi"))?.isOwn).toBe(false);
    expect((await getRecipeForViewer("r2", null))?.isOwn).toBe(false);
  });
});

describe("getRecipeForViewer comments", () => {
  const now = new Date("2026-11-25T12:00:00Z");
  const comment = (id: string, userId: string, editedAfterMs: number) => ({
    id,
    body: "Lovely",
    createdAt: now,
    updatedAt: new Date(now.getTime() + editedAfterMs),
    user: {
      id: userId,
      username: userId,
      firstName: "Amara",
      lastName: "Okafor",
      image: null,
    },
  });

  it("marks your own comments and edited ones", async () => {
    db.recipe.findUnique.mockResolvedValue({
      id: "r4",
      title: "Egusi",
      description: null,
      isPublic: true,
      authorId: "chidi",
      prepMinutes: null,
      cookMinutes: null,
      servings: null,
      tribe: { name: "Igbo", slug: "igbo" },
      author: { username: "chidi" },
      photos: [],
      dietary: [],
      ingredients: [],
      steps: [],
      comments: [comment("c1", "amara", 60_000), comment("c2", "funke", 0)],
    });
    const recipe = await getRecipeForViewer("r4", "amara");
    expect(recipe?.comments).toMatchObject([
      { id: "c1", isOwn: true, edited: true, authorName: "Amara Okafor" },
      { id: "c2", isOwn: false, edited: false },
    ]);
  });
});

describe("getRecipeTabTitle", () => {
  it("shows the name of public recipes only", async () => {
    db.recipe.findUnique.mockResolvedValueOnce({
      title: "Suya",
      isPublic: true,
    });

    expect(await getRecipeTabTitle("r1")).toBe("Suya");

    db.recipe.findUnique.mockResolvedValueOnce({
      title: "Secret",
      isPublic: false,
    });

    expect(await getRecipeTabTitle("r2")).toBe("Recipe");

    db.recipe.findUnique.mockResolvedValueOnce(null);

    expect(await getRecipeTabTitle("r3")).toBe("Recipe");
  });
});
