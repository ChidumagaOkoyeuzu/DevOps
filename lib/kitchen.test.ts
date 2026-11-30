// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import { beforeEach, describe, expect, it, vi } from "vitest";
import { getTribe, getTribes } from "./kitchen";

// A pretend database, so these tests never touch a real one
const db = vi.hoisted(() => ({
  tribe: { findMany: vi.fn(), findUnique: vi.fn() },
  recipe: { findMany: vi.fn(), findUnique: vi.fn() },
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
