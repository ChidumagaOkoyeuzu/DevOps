// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

"use client";

// The buttons on a recipe: rate, save and like

import { useState, useTransition } from "react";
import { rateRecipe, toggleLike, toggleSave } from "@/app/actions/social";
import { ThumbsUpIcon } from "@/components/icons";
import { STAR_PATH } from "@/components/stars";

const OUTLINE =
  "inline-flex h-10 items-center justify-center gap-2 border border-primary px-4 text-sm font-semibold text-ink-strong hover:bg-black/5 disabled:opacity-60 dark:hover:bg-white/10";

export function RateStars({
  recipeId,
  current,
}: {
  recipeId: string;
  current: number | null;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const [chosen, setChosen] = useState(current);
  const [pending, startTransition] = useTransition();
  const shown = hover ?? chosen ?? 0;

  function rate(stars: number) {
    setChosen(stars); // show it straight away
    startTransition(() => rateRecipe(recipeId, stars));
  }

  return (
    <fieldset className="flex items-center gap-3 text-xs">
      <legend className="sr-only">Rate this recipe</legend>
      <span aria-hidden="true">
        {chosen ? "Your rating" : "Rate this recipe"}
      </span>
      <span
        className="inline-flex text-premium"
        onMouseLeave={() => setHover(null)}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={pending}
            aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
            aria-pressed={chosen === star}
            onMouseEnter={() => setHover(star)}
            onFocus={() => setHover(star)}
            onBlur={() => setHover(null)}
            onClick={() => rate(star)}
            className="p-0.5"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d={STAR_PATH}
                fill={star <= shown ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        ))}
      </span>
    </fieldset>
  );
}

export function SaveAndLike({
  recipeId,
  saved,
  liked,
  likeCount,
}: {
  recipeId: string;
  saved: boolean;
  liked: boolean;
  likeCount: number;
}) {
  const [pending, startTransition] = useTransition();
  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        disabled={pending}
        aria-pressed={saved}
        onClick={() => startTransition(() => toggleSave(recipeId))}
        className={`${OUTLINE} ${saved ? "bg-primary text-on-primary hover:bg-primary" : ""}`}
      >
        <span aria-hidden="true">+</span>
        {saved ? "Saved" : "Save"}
      </button>
      <button
        type="button"
        disabled={pending}
        aria-pressed={liked}
        onClick={() => startTransition(() => toggleLike(recipeId))}
        className={`${OUTLINE} ${liked ? "bg-primary text-on-primary hover:bg-primary" : ""}`}
      >
        <ThumbsUpIcon filled={liked} />
        {liked ? "Liked" : "Like"} · {likeCount}
      </button>
    </div>
  );
}
