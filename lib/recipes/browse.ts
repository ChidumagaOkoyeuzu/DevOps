
// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

// Search, filters, sorting and pages for the All recipes page.
// The filters live in the address (?q=jollof&tribe=yoruba&page=2),
// so a filtered list can be bookmarked and shared.

import type { Prisma } from "@/app/generated/prisma/client";
import { isDietarySlug } from "@/lib/recipes/dietary";
import { getRecipeSummaries, type RecipeSummary } from "@/lib/recipes/recipes";

export const PAGE_SIZE = 9;

export const SORT_OPTIONS = [
  { value: "popular", label: "Most popular" },
  { value: "top-rated", label: "Top rated" },
  { value: "newest", label: "Newest" },
  { value: "quickest", label: "Quickest" },
] as const;

export type SortOption = (typeof SORT_OPTIONS)[number]["value"];

export const COOK_TIMES = [
  { value: "under-30", label: "Under 30 mins" },
  { value: "30-60", label: "30 to 60 mins" },
  { value: "over-60", label: "Over 1 hour" },
] as const;

export type CookTime = (typeof COOK_TIMES)[number]["value"];

export type BrowseFilters = {
  q: string;
  tribe: string | null;
  dietary: string | null;
  time: CookTime | null;
  sort: SortOption;
  page: number;
};

type Params = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

// Reads the filters from the address, ignoring anything unexpected
export function parseBrowseParams(params: Params): BrowseFilters {
  const sort = first(params.sort);
  const time = first(params.time);
  const dietary = first(params.dietary);
  const tribe = first(params.tribe);
  const page = Number.parseInt(first(params.page), 10);

  return {
    q: first(params.q).slice(0, 80),
    tribe: /^[a-z0-9-]{1,40}$/.test(tribe) ? tribe : null,
    dietary: isDietarySlug(dietary) ? dietary : null,
    time: COOK_TIMES.some((option) => option.value === time)
      ? (time as CookTime)
      : null,
    sort: SORT_OPTIONS.some((option) => option.value === sort)
      ? (sort as SortOption)
      : "popular",
    page: Number.isFinite(page) && page > 0 ? page : 1,
  };
}

// The database filter: public recipes matching the search, tribe and diet
export function buildRecipeWhere(
  filters: Pick<BrowseFilters, "q" | "tribe" | "dietary">,
): Prisma.RecipeWhereInput {
  const where: Prisma.RecipeWhereInput = { isPublic: true };

  if (filters.q) {
    const contains = { contains: filters.q, mode: "insensitive" as const };

    where.OR = [
      { title: contains },
      { description: contains },
      { ingredients: { some: { name: contains } } },
    ];
  }

  if (filters.tribe) where.tribe = { slug: filters.tribe };
  if (filters.dietary) where.dietary = { has: filters.dietary };

  return where;
}

// Whether a recipe's total time fits the cook time filter
export function matchesCookTime(
  minutes: number | null,
  time: CookTime | null,
): boolean {
  if (!time) return true;
  if (minutes === null) return false;
  if (time === "under-30") return minutes < 30;
  if (time === "30-60") return minutes >= 30 && minutes <= 60;

  return minutes > 60;
}

// Orders recipes for the chosen sort (returns a new list)
export function sortSummaries(
  recipes: RecipeSummary[],
  sort: SortOption,
): RecipeSummary[] {
  const list = [...recipes];

  const newest = (a: RecipeSummary, b: RecipeSummary) =>
    b.createdAt.getTime() - a.createdAt.getTime();

  if (sort === "newest") return list.sort(newest);

  if (sort === "quickest") {
    return list.sort(
      (a, b) =>
        (a.totalMinutes ?? Infinity) - (b.totalMinutes ?? Infinity) ||
        newest(a, b),
    );
  }

  if (sort === "top-rated") {
    return list.sort(
      (a, b) =>
        (b.averageRating ?? 0) - (a.averageRating ?? 0) ||
        b.ratingCount - a.ratingCount,
    );
  }

  // Most popular: most likes, then most ratings
  return list.sort(
    (a, b) =>
      b.likeCount - a.likeCount ||
      b.ratingCount - a.ratingCount ||
      newest(a, b),
  );
}

export type Page<T> = {
  items: T[];
  page: number;
  pageCount: number;
  total: number;
};

// One page of a list. A page past the end shows the last page.
export function paginate<T>(items: T[], page: number, size: number): Page<T> {
  const pageCount = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(Math.max(1, page), pageCount);

  return {
    items: items.slice((current - 1) * size, current * size),
    page: current,
    pageCount,
    total: items.length,
  };
}

// The address for these filters with some changed, e.g. the next page.
// Changing a filter goes back to page 1.
export function browseHref(
  filters: BrowseFilters,
  changes: Partial<BrowseFilters> = {},
): string {
  const next = { ...filters, ...changes };

  if (!("page" in changes)) next.page = 1;

  const params = new URLSearchParams();

  if (next.q) params.set("q", next.q);
  if (next.tribe) params.set("tribe", next.tribe);
  if (next.dietary) params.set("dietary", next.dietary);
  if (next.time) params.set("time", next.time);
  if (next.sort !== "popular") params.set("sort", next.sort);
  if (next.page > 1) params.set("page", String(next.page));

  const query = params.toString();

  return query ? `/recipes?${query}` : "/recipes";
}

// The recipes for the All recipes page
export async function searchRecipes(
  filters: BrowseFilters,
): Promise<Page<RecipeSummary>> {
  const matches = await getRecipeSummaries(buildRecipeWhere(filters));

  const timed = matches.filter((recipe) =>
    matchesCookTime(recipe.totalMinutes, filters.time),
  );

  return paginate(sortSummaries(timed, filters.sort), filters.page, PAGE_SIZE);
}
