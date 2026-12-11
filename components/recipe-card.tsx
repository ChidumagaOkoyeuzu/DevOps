// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import Image from "next/image";
import Link from "next/link";
import { Stars } from "@/components/stars";
import { formatMinutes } from "@/lib/format";
import { ratingsLabel } from "@/lib/ratings";
import type { RecipeSummary } from "@/lib/recipes/recipes";

export function RecipeCard({
  recipe,
  showAuthor = true,
}: {
  recipe: RecipeSummary;
  showAuthor?: boolean;
}) {
  const time = formatMinutes(recipe.totalMinutes);
  return (
    <Link
      href={`/recipes/${recipe.id}`}
      className="group flex h-full flex-col overflow-hidden border border-line bg-surface"
    >
      <div className="relative aspect-[4/3] bg-line">
        {recipe.photoUrl && (
          <Image
            src={recipe.photoUrl}
            alt={recipe.title}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            unoptimized={recipe.photoUrl.startsWith("/uploads/")}
            className="object-cover"
          />
        )}
        {!recipe.isPublic && (
          <span className="absolute left-3 top-3 bg-footer px-3 py-1 text-xs font-semibold text-white">
            Private
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <h2 className="font-heading text-lg font-semibold text-ink-strong group-hover:underline">
          {recipe.title}
        </h2>
        <p className="text-xs text-muted">
          {showAuthor && <>by {recipe.authorName} · </>}
          {recipe.tribeName}
          {time && <> · {time}</>}
        </p>
        <div className="mt-1 flex items-center gap-2">
          <Stars value={recipe.averageRating} />
        </div>
        <p className="text-xs text-muted">
          {recipe.ratingCount > 0
            ? ratingsLabel(recipe.ratingCount)
            : "No ratings yet"}
        </p>
      </div>
    </Link>
  );
}

// A grid of cards, or a message when there are none
export function RecipeGrid({
  recipes,
  empty,
  showAuthor = true,
}: {
  recipes: RecipeSummary[];
  empty: React.ReactNode;
  showAuthor?: boolean;
}) {
  if (recipes.length === 0) {
    return <div className="mt-6 text-muted">{empty}</div>;
  }
  return (
    <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {recipes.map((recipe) => (
        <li key={recipe.id}>
          <RecipeCard recipe={recipe} showAuthor={showAuthor} />
        </li>
      ))}
    </ul>
  );
}

export function RecipeGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <ul
      className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      aria-label="Loading recipes"
    >
      {Array.from({ length: count }, (_, index) => (
        <li key={index} className="aspect-[4/3] animate-pulse bg-line" />
      ))}
    </ul>
  );
}
