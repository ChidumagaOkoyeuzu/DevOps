// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

"use client";

// The buttons on a recipe: save and like

import { useTransition } from "react";
import { toggleLike, toggleSave } from "@/app/actions/social";
import { ThumbsUpIcon } from "@/components/icons";

const OUTLINE =
  "inline-flex h-10 items-center justify-center gap-2 border border-primary px-4 text-sm font-semibold text-ink-strong hover:bg-black/5 disabled:opacity-60 dark:hover:bg-white/10";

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
