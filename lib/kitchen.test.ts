// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  getProfileById,
  getRecipeForEdit,
  getTribe,
  getTribes,
  getUsedDietaryTags,
} from "./kitchen";

// A pretend database, so these tests never touch a real one
const db = vi.hoisted(() => ({
  tribe: { findMany: vi.fn(), findUnique: vi.fn() },
  recipe: { findMany: vi.fn(), findUnique: vi.fn() },
  user: { findUnique: vi.fn() },
}));
vi.mock("@/lib/prisma", () => ({ prisma: db }));

beforeEach(() => vi.clearAllMocks());

const row = (id: string, changes = {}) => ({
  id,
  title: id,
  prepMinutes: 10,
  cookMinutes: 10,
  isPublic: true,
  createdAt: new Date("2026-11-01"),
  tribe: { name: "Igbo", slug: "igbo" },
  author: { username: "chidi" },
  photos: [],
  ...changes,
});

describe("getTribe", () => {
  it("returns null for a tribe that doesn't exist", async () => {
    db.tribe.findUnique.mockResolvedValue(null);
    expect(await getTribe("nope")).toBeNull();
  });

  it("returns a tribe with its public recipes", async () => {
    db.tribe.findUnique.mockResolvedValue({ name: "Igbo", slug: "igbo" });
    db.recipe.findMany.mockResolvedValue([row("abacha")]);
    const tribe = await getTribe("igbo");
    expect(tribe?.recipes[0].id).toBe("abacha");
    expect(db.recipe.findMany.mock.calls[0][0].where).toEqual({
      isPublic: true,
      tribe: { slug: "igbo" },
    });
  });
});

describe("getTribes", () => {
  it("lists tribes A to Z", async () => {
    db.tribe.findMany.mockResolvedValue([
      { slug: "efik-ibibio", name: "Efik & Ibibio" },
    ]);
    expect(await getTribes()).toHaveLength(1);
    expect(db.tribe.findMany.mock.calls[0][0].orderBy).toEqual({ name: "asc" });
  });
});

describe("getRecipeForEdit", () => {
  const recipe = {
    id: "r1",
    authorId: "u1",
    title: "Suya",
    description: null,
    prepMinutes: 10,
    cookMinutes: 20,
    servings: 2,
    isPublic: true,
    dietary: [],
    tribe: { slug: "hausa" },
    photos: [{ url: "/s.jpg" }],
    ingredients: [{ name: "beef", quantity: "0.5", unit: "kg" }],
    steps: [{ instruction: "Grill it" }],
  };

  it("only lets the author edit", async () => {
    db.recipe.findUnique.mockResolvedValue(recipe);
    expect(await getRecipeForEdit("r1", "someone-else")).toBeNull();
    db.recipe.findUnique.mockResolvedValue(null);
    expect(await getRecipeForEdit("missing", "u1")).toBeNull();
  });

  it("returns the form values", async () => {
    db.recipe.findUnique.mockResolvedValue(recipe);
    expect(await getRecipeForEdit("r1", "u1")).toMatchObject({
      description: "",
      tribeSlug: "hausa",
      ingredients: [{ name: "beef", quantity: 0.5, unit: "kg" }],
      steps: ["Grill it"],
      photos: ["/s.jpg"],
    });
  });
});

const user = {
  id: "u1",
  firstName: "Amara",
  lastName: "Okafor",
  username: "amara",
  bio: null,
  image: null,
  theme: "dark",
  units: "imperial",
};

describe("getProfileById", () => {
  it("returns a profile with preferences", async () => {
    db.user.findUnique.mockResolvedValue(user);
    expect(await getProfileById("u1")).toMatchObject({
      name: "Amara Okafor",
      units: "imperial",
      theme: "dark",
    });
    db.user.findUnique.mockResolvedValue(null);
    expect(await getProfileById("missing")).toBeNull();
  });
});

describe("getUsedDietaryTags", () => {
  it("lists only tags that public recipes have, in the standard order", async () => {
    db.recipe.findMany.mockResolvedValue([
      { dietary: ["nut-free", "vegetarian"] },
      { dietary: ["nut-free"] },
      { dietary: [] },
    ]);
    expect(await getUsedDietaryTags()).toEqual(["vegetarian", "nut-free"]);
    expect(db.recipe.findMany.mock.calls[0][0].where).toEqual({
      isPublic: true,
    });
  });

  it("is empty when no recipe has a tag", async () => {
    db.recipe.findMany.mockResolvedValue([{ dietary: [] }]);
    expect(await getUsedDietaryTags()).toEqual([]);
  });
});
