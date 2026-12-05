
// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { RecipeSummary } from "./recipes";
import {
  browseHref,
  buildRecipeWhere,
  matchesCookTime,
  paginate,
  parseBrowseParams,
  searchRecipes,
  sortSummaries,
} from "./browse";

const db = vi.hoisted(() => ({ recipe: { findMany: vi.fn() } }));
vi.mock("@/lib/prisma", () => ({ prisma: db }));

beforeEach(() => vi.clearAllMocks());

function recipe(id: string, changes: Partial<RecipeSummary> = {}): RecipeSummary {
  return {
    id,
    title: id,
    tribeName: "Yoruba",
    tribeSlug: "yoruba",
    authorUsername: "cook",
    authorName: "Cook",
    photoUrl: null,
    totalMinutes: 40,
    isPublic: true,
    createdAt: new Date("2026-11-01"),
    averageRating: null,
    ratingCount: 0,
    likeCount: 0,
    ...changes,
  };
}

describe("parseBrowseParams", () => {
  it("uses sensible defaults", () => {
    expect(parseBrowseParams({})).toEqual({
      q: "",
      tribe: null,
      dietary: null,
      time: null,
      sort: "popular",
      page: 1,
    });
  });

  it("reads valid filters", () => {
    expect(
      parseBrowseParams({
        q: "  jollof ",
        tribe: "yoruba",
        dietary: "vegetarian",
        time: "under-30",
        sort: "quickest",
        page: "3",
      }),
    ).toEqual({
      q: "jollof",
      tribe: "yoruba",
      dietary: "vegetarian",
      time: "under-30",
      sort: "quickest",
      page: 3,
    });
  });

  it("ignores anything unexpected", () => {
    const filters = parseBrowseParams({
      tribe: "<script>",
      dietary: "meat-only",
      time: "forever",
      sort: "random",
      page: "-2",
      q: ["first", "second"],
    });

    expect(filters).toMatchObject({
      tribe: null,
      dietary: null,
      time: null,
      sort: "popular",
      page: 1,
      q: "first",
    });
  });
});

describe("buildRecipeWhere", () => {
  it("only ever shows public recipes", () => {
    expect(buildRecipeWhere({ q: "", tribe: null, dietary: null })).toEqual({
      isPublic: true,
    });
  });

  it("searches names, descriptions and ingredients", () => {
    const where = buildRecipeWhere({
      q: "egusi",
      tribe: "igbo",
      dietary: "nut-free",
    });

    expect(where.OR).toHaveLength(3);
    expect(where.tribe).toEqual({ slug: "igbo" });
    expect(where.dietary).toEqual({ has: "nut-free" });
  });
});

describe("matchesCookTime", () => {
  it("sorts times into the three groups", () => {
    expect(matchesCookTime(20, "under-30")).toBe(true);
    expect(matchesCookTime(30, "under-30")).toBe(false);
    expect(matchesCookTime(45, "30-60")).toBe(true);
    expect(matchesCookTime(61, "over-60")).toBe(true);
    expect(matchesCookTime(null, "over-60")).toBe(false);
    expect(matchesCookTime(null, null)).toBe(true);
  });
});

describe("sortSummaries", () => {
  const list = [
    recipe("old-quick", {
      totalMinutes: 10,
      createdAt: new Date("2026-01-01"),
    }),
    recipe("middle", { createdAt: new Date("2026-06-01") }),
    recipe("new", {
      createdAt: new Date("2026-11-20"),
      totalMinutes: null,
    }),
  ];

  const ids = (sorted: RecipeSummary[]) => sorted.map((r) => r.id);

  it("most popular puts the most liked first", () => {
    const rated = [
      ...list,
      recipe("liked", {
        likeCount: 5,
        averageRating: 3,
        ratingCount: 1,
      }),
    ];

    expect(ids(sortSummaries(rated, "popular"))[0]).toBe("liked");
  });

  it("top rated puts the best average first", () => {
    const rated = [
      ...list,
      recipe("rated", {
        averageRating: 5,
        ratingCount: 4,
      }),
    ];

    expect(ids(sortSummaries(rated, "top-rated"))[0]).toBe("rated");
  });

  it("newest puts the latest first", () => {
    expect(ids(sortSummaries(list, "newest"))).toEqual([
      "new",
      "middle",
      "old-quick",
    ]);
  });

  it("quickest puts the shortest first and unknown times last", () => {
    const sorted = ids(sortSummaries(list, "quickest"));

    expect(sorted[0]).toBe("old-quick");
    expect(sorted.at(-1)).toBe("new");
  });

  it("doesn't change the original list", () => {
    sortSummaries(list, "newest");
    expect(list[0].id).toBe("old-quick");
  });
});

describe("paginate", () => {
  const items = Array.from({ length: 10 }, (_, i) => i);

  it("splits a list into pages", () => {
    expect(paginate(items, 2, 4)).toEqual({
      items: [4, 5, 6, 7],
      page: 2,
      pageCount: 3,
      total: 10,
    });
  });

  it("shows the last page for a page past the end", () => {
    expect(paginate(items, 9, 4).page).toBe(3);
  });

  it("has one empty page for no items", () => {
    expect(paginate([], 1, 4)).toEqual({
      items: [],
      page: 1,
      pageCount: 1,
      total: 0,
    });
  });
});

describe("browseHref", () => {
  const filters = parseBrowseParams({
    q: "rice",
    tribe: "yoruba",
    page: "2",
  });

  it("keeps the filters and changes the page", () => {
    expect(browseHref(filters, { page: 3 })).toBe(
      "/recipes?q=rice&tribe=yoruba&page=3",
    );
  });

  it("goes back to page 1 when a filter changes", () => {
    expect(browseHref(filters, { sort: "quickest" })).toBe(
      "/recipes?q=rice&tribe=yoruba&sort=quickest",
    );
  });

  it("is plain /recipes with no filters", () => {
    expect(browseHref(parseBrowseParams({}))).toBe("/recipes");
  });
});

describe("searchRecipes", () => {
  it("filters by time, sorts and pages the results", async () => {
    const row = (id: string, prepMinutes: number) => ({
      id,
      title: id,
      prepMinutes,
      cookMinutes: 0,
      isPublic: true,
      createdAt: new Date("2026-11-01"),
      tribe: { name: "Hausa", slug: "hausa" },
      author: { username: "cook" },
      photos: [],
      ratings: [],
      _count: { likes: 0 },
    });

    db.recipe.findMany.mockResolvedValue([
      row("slow", 90),
      row("fast", 20),
    ]);

    const result = await searchRecipes(
      parseBrowseParams({ time: "under-30", tribe: "hausa" }),
    );

    expect(result.items.map((r) => r.id)).toEqual(["fast"]);
    expect(result.total).toBe(1);
    expect(db.recipe.findMany.mock.calls[0][0].where.tribe).toEqual({
      slug: "hausa",
    });
  });
});
