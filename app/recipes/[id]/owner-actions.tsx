// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

"use client";

// Edit and Delete, shown on a recipe only to the person who wrote it

import Link from "next/link";
import { useState, useTransition } from "react";
import { deleteRecipe } from "@/app/actions/recipes";

const OUTLINE =
  "inline-flex h-10 items-center justify-center gap-2 border border-primary px-4 text-sm font-semibold text-ink-strong hover:bg-black/5 disabled:opacity-60 dark:hover:bg-white/10";

export function OwnerActions({ recipeId }: { recipeId: string }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Link href={`/recipes/${recipeId}/edit`} className={OUTLINE}>
        Edit recipe
      </Link>
      {confirming ? (
        <span
          role="alert"
          className="flex flex-wrap items-center gap-3 text-sm"
        >
          Delete this recipe for good?
          <button
            type="button"
            disabled={pending}
            onClick={() => startTransition(() => deleteRecipe(recipeId))}
            className="inline-flex h-10 items-center bg-danger px-4 font-semibold text-white disabled:opacity-60"
          >
            {pending ? "Deleting…" : "Yes, delete"}
          </button>
          <button
            type="button"
            onClick={() => setConfirming(false)}
            className="underline"
          >
            Cancel
          </button>
        </span>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className={`${OUTLINE} border-danger text-danger`}
        >
          Delete
        </button>
      )}
    </div>
  );
}
