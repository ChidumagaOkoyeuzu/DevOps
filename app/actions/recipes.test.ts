// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import { beforeEach, describe, expect, it, vi } from "vitest";
import { deleteRecipe } from "./recipes";

// Pretend database, login and redirect, so this runs without a server
const db = vi.hoisted(() => ({
  recipe: { findUnique: vi.fn(), delete: vi.fn() },
}));
vi.mock("@/lib/prisma", () => ({ prisma: db }));
vi.mock("@/lib/session", () => ({
  requireUser: vi.fn().mockResolvedValue({ id: "amara" }),
}));
const redirect = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ redirect }));

beforeEach(() => vi.clearAllMocks());

describe("deleteRecipe", () => {
  it("won't delete someone else's recipe", async () => {
    db.recipe.findUnique.mockResolvedValue({ authorId: "chidi" });
    await expect(deleteRecipe("r1")).rejects.toThrow(/your own/);
    expect(db.recipe.delete).not.toHaveBeenCalled();
  });

  it("won't delete a recipe that doesn't exist", async () => {
    db.recipe.findUnique.mockResolvedValue(null);
    await expect(deleteRecipe("missing")).rejects.toThrow();
  });

  it("deletes your own recipe, then goes to My kitchen", async () => {
    db.recipe.findUnique.mockResolvedValue({ authorId: "amara" });
    await deleteRecipe("r1");
    expect(db.recipe.delete).toHaveBeenCalledWith({ where: { id: "r1" } });
    expect(redirect).toHaveBeenCalledWith("/kitchen");
  });
});
