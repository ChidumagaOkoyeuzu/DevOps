// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { AutoSubmitForm } from "@/components/auto-submit-form";
import { FilterIcon, SearchIcon } from "@/components/icons";
import { Pagination } from "@/components/pagination";
import { RecipeGrid, RecipeGridSkeleton } from "@/components/recipe-card";
import { getTribes, getUsedDietaryTags } from "@/lib/kitchen";
import {
  browseHref,
  COOK_TIMES,
  parseBrowseParams,
  searchRecipes,
  SORT_OPTIONS,
} from "@/lib/recipes/browse";
import { DIETARY_TAGS } from "@/lib/recipes/dietary";

export const metadata: Metadata = { title: "All recipes" };

export default function RecipesPage({ searchParams }: PageProps<"/recipes">) {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10">
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Recipes" }]}
      />
      <h1 className="mt-6 text-4xl text-ink-strong">All recipes</h1>
      <p className="mt-2 text-sm text-muted">
        Nigerian home cooking shared by our community.
      </p>
      {/* The filters and list depend on the address, so they stream in */}
      <Suspense fallback={<RecipeGridSkeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Results({
  searchParams,
}: {
  searchParams: PageProps<"/recipes">["searchParams"];
}) {
  await connection();
  const filters = parseBrowseParams(await searchParams);
  const [result, tribes, usedDietary] = await Promise.all([
    searchRecipes(filters),
    getTribes(),
    getUsedDietaryTags(),
  ]);
  const tribeOptions = tribes.map((tribe) => ({
    value: tribe.slug,
    label: tribe.name,
  }));
  // Only tags some recipe actually has (plus the one picked, if any)
  const dietaryOptions = DIETARY_TAGS.filter(
    (tag) => usedDietary.includes(tag.slug) || tag.slug === filters.dietary,
  ).map((tag) => ({ value: tag.slug as string, label: tag.label as string }));
  const groups = [
    // No recipe has a dietary tag yet: leave the Dietary row out
    ...(dietaryOptions.length > 0
      ? [
          {
            name: "dietary",
            label: "Dietary",
            value: filters.dietary ?? "",
            options: dietaryOptions,
          },
        ]
      : []),
    {
      name: "time",
      label: "Cook time",
      value: filters.time ?? "",
      options: [...COOK_TIMES],
    },
    {
      name: "tribe",
      label: "Tribe",
      value: filters.tribe ?? "",
      options: tribeOptions,
    },
  ];
  // Each filter in use, so it can be shown and removed
  const labelOf = (
    options: { value: string; label: string }[],
    value: string | null,
  ) => options.find((option) => option.value === value)?.label;
  const active: { key: string; label: string; href: string }[] = [];
  const dietaryLabel = labelOf(dietaryOptions, filters.dietary);
  const timeLabel = labelOf([...COOK_TIMES], filters.time);
  const tribeLabel = labelOf(tribeOptions, filters.tribe);
  if (dietaryLabel) {
    active.push({
      key: "dietary",
      label: dietaryLabel,
      href: browseHref(filters, { dietary: null }),
    });
  }
  if (timeLabel) {
    active.push({
      key: "time",
      label: timeLabel,
      href: browseHref(filters, { time: null }),
    });
  }
  if (tribeLabel) {
    active.push({
      key: "tribe",
      label: tribeLabel,
      href: browseHref(filters, { tribe: null }),
    });
  }

  return (
    <>
      <AutoSubmitForm action="/recipes" className="mt-8">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative min-w-60 flex-1 sm:max-w-md">
            <label htmlFor="q" className="sr-only">
              Search recipes or ingredients
            </label>
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={filters.q}
              placeholder="Search recipes or ingredients"
              className="h-11 w-full border border-field bg-surface pl-9 pr-3 text-sm placeholder:text-muted"
            />
          </div>

          {/* One Filters button; the choices open in a panel */}
          <details className="relative">
            <summary className="flex h-11 cursor-pointer list-none items-center gap-2 border border-field bg-surface px-4 text-sm font-semibold text-ink-strong [&::-webkit-details-marker]:hidden">
              <FilterIcon />
              Filters
              {active.length > 0 && (
                <span className="inline-flex size-5 items-center justify-center bg-primary text-xs text-on-primary">
                  {active.length}
                </span>
              )}
            </summary>
            <div className="absolute left-0 z-20 mt-2 flex w-[min(90vw,34rem)] flex-col gap-5 border border-line bg-surface p-5 shadow-lg">
              {groups.map((group) => (
                <fieldset key={group.name}>
                  <legend className="text-xs font-semibold uppercase tracking-wide text-muted">
                    {group.label}
                  </legend>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {[{ value: "", label: "Any" }, ...group.options].map(
                      (option) => (
                        <label key={option.value} className="cursor-pointer">
                          <input
                            type="radio"
                            name={group.name}
                            value={option.value}
                            defaultChecked={group.value === option.value}
                            className="peer sr-only"
                          />
                          <span className="inline-flex h-9 items-center border border-field px-3 text-sm peer-checked:border-primary peer-checked:bg-primary peer-checked:text-on-primary peer-focus-visible:outline-2 peer-focus-visible:outline-brand">
                            {option.label}
                          </span>
                        </label>
                      ),
                    )}
                  </div>
                </fieldset>
              ))}
              <noscript>
                <button
                  type="submit"
                  className="h-10 bg-primary px-4 text-sm font-semibold text-on-primary"
                >
                  Apply filters
                </button>
              </noscript>
            </div>
          </details>

          {/* Sort, kept quiet on the right */}
          <label className="ml-auto flex items-center gap-1 text-sm text-muted">
            Sort:
            <select
              name="sort"
              defaultValue={filters.sort}
              className="h-11 cursor-pointer bg-transparent pr-1 font-semibold text-ink-strong"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </AutoSubmitForm>

      {/* Count, and the filters in use as chips you can remove */}
      <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-muted">
        <p aria-live="polite" className="mr-2">
          {result.total} {result.total === 1 ? "recipe" : "recipes"}
          {filters.q && <> for “{filters.q}”</>}
        </p>
        {active.map((chip) => (
          <Link
            key={chip.key}
            href={chip.href}
            aria-label={`Remove filter: ${chip.label}`}
            className="inline-flex h-7 items-center gap-1 border border-line bg-surface px-2 text-ink-strong hover:border-primary"
          >
            {chip.label}
            <span aria-hidden="true">×</span>
          </Link>
        ))}
        {active.length > 1 && (
          <Link href="/recipes" className="ml-1 text-brand underline">
            Clear all
          </Link>
        )}
      </div>

      <RecipeGrid
        recipes={result.items}
        empty={
          <p>
            No recipes match that yet.{" "}
            <Link href="/recipes/new" className="text-brand underline">
              Share one
            </Link>
            ?
          </p>
        }
      />

      <Pagination
        page={result.page}
        pageCount={result.pageCount}
        hrefFor={(page) => browseHref(filters, { page })}
      />
    </>
  );
}
