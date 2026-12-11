// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { RecipeGrid, RecipeGridSkeleton } from "@/components/recipe-card";
import { SearchBox } from "@/components/search-box";
import { getKitchen, getProfileById } from "@/lib/kitchen";
import { requireUser } from "@/lib/session";
import { timeAgo } from "@/lib/time";

export const metadata: Metadata = { title: "My kitchen" };

const SHOW = [
  { value: "all", label: "All" },
  { value: "public", label: "Public" },
  { value: "private", label: "Private" },
] as const;

// Your profile: your recipes, the ones you saved and your comments
export default function KitchenPage({ searchParams }: PageProps<"/kitchen">) {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10">
      <Suspense fallback={<RecipeGridSkeleton />}>
        <Kitchen searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Kitchen({
  searchParams,
}: {
  searchParams: PageProps<"/kitchen">["searchParams"];
}) {
  await connection();
  const user = await requireUser("/kitchen");
  const [profile, kitchen, params] = await Promise.all([
    getProfileById(user.id),
    getKitchen(user.id),
    searchParams,
  ]);
  const show =
    SHOW.find((option) => option.value === params.show)?.value ?? "all";
  const recipes = kitchen.recipes.filter(
    (recipe) =>
      show === "all" ||
      (show === "public" ? recipe.isPublic : !recipe.isPublic),
  );
  const name = profile?.name ?? user.firstName;

  return (
    <>
      {/* Profile header */}
      <header className="flex flex-wrap items-start gap-6 border-b border-line pb-8">
        <Link
          href="/account"
          aria-label="Change your profile picture"
          className="relative"
        >
          <Avatar name={name} image={profile?.image ?? null} size={96} />
          <span
            aria-hidden="true"
            className="absolute bottom-0 right-0 flex size-7 items-center justify-center rounded-full border-2 border-page bg-brand-deep text-white"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
              <circle cx="12" cy="13" r="3.5" />
            </svg>
          </span>
        </Link>
        <div className="flex-1">
          <h1 className="text-4xl text-ink-strong">{name}</h1>
          {profile?.username && (
            <p className="mt-1 text-xs text-muted">@{profile.username}</p>
          )}
          <p className="mt-2 max-w-md text-sm">
            {profile?.bio ?? "Tell other cooks a little about yourself."}
          </p>
          <Link
            href="/account"
            className="mt-4 inline-flex h-9 items-center gap-2 border border-primary px-3 text-xs font-semibold"
          >
            Edit profile
          </Link>
        </div>
      </header>

      <div className="mt-8 max-w-sm">
        <SearchBox showLabel />
      </div>

      {/* My recipes */}
      <section
        id="my-recipes"
        aria-labelledby="mine"
        className="mt-12 scroll-mt-20"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="mine" className="text-2xl text-ink-strong">
            My recipes{" "}
            <span className="font-sans text-xs font-normal text-muted">
              {kitchen.recipes.length}{" "}
              {kitchen.recipes.length === 1 ? "recipe" : "recipes"}
            </span>
          </h2>
          <div className="flex items-center gap-4 text-xs">
            <nav aria-label="Show recipes" className="flex gap-3">
              {SHOW.map((option) => (
                <Link
                  key={option.value}
                  href={
                    option.value === "all"
                      ? "/kitchen"
                      : `/kitchen?show=${option.value}`
                  }
                  aria-current={show === option.value ? "page" : undefined}
                  className={
                    show === option.value
                      ? "font-semibold text-ink-strong underline underline-offset-4"
                      : "text-muted hover:underline"
                  }
                >
                  {option.label}
                </Link>
              ))}
            </nav>
            <Link
              href="/recipes/new"
              className="inline-flex h-9 items-center border border-primary px-3 font-semibold"
            >
              + Create recipe
            </Link>
          </div>
        </div>
        <RecipeGrid
          recipes={recipes}
          showAuthor={false}
          empty={
            <p>
              {show === "all"
                ? "You haven't shared a recipe yet. "
                : "None here. "}
              <Link href="/recipes/new" className="text-brand underline">
                Create one
              </Link>
              .
            </p>
          }
        />
      </section>

      {/* Saved recipes */}
      <section
        id="favourites"
        aria-labelledby="saved"
        className="mt-12 scroll-mt-20"
      >
        <h2 id="saved" className="text-2xl text-ink-strong">
          Favourites{" "}
          <span className="font-sans text-xs font-normal text-muted">
            {kitchen.saved.length} saved
          </span>
        </h2>
        <RecipeGrid
          recipes={kitchen.saved}
          empty={
            <p>
              Tap &quot;Save to My kitchen&quot; on any recipe to keep it here.{" "}
              <Link href="/recipes" className="text-brand underline">
                Browse recipes
              </Link>
            </p>
          }
        />
      </section>

      {/* Comments */}
      <section aria-labelledby="my-comments" className="mt-12">
        <h2 id="my-comments" className="text-2xl text-ink-strong">
          My comments{" "}
          <span className="font-sans text-xs font-normal text-muted">
            {kitchen.comments.length}{" "}
            {kitchen.comments.length === 1 ? "comment" : "comments"}
          </span>
        </h2>
        {kitchen.comments.length === 0 ? (
          <p className="mt-6 text-sm text-muted">No comments yet.</p>
        ) : (
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {kitchen.comments.map((comment) => (
              <li key={comment.id} className="flex gap-3 py-4">
                <div className="relative size-10 shrink-0 bg-line">
                  {comment.recipePhoto && (
                    <Image
                      src={comment.recipePhoto}
                      alt=""
                      fill
                      sizes="40px"
                      unoptimized={comment.recipePhoto.startsWith("/uploads/")}
                      className="object-cover"
                    />
                  )}
                </div>
                <div>
                  <p className="text-xs">
                    <Link
                      href={`/recipes/${comment.recipeId}#comments`}
                      className="font-semibold underline underline-offset-2"
                    >
                      On {comment.recipeTitle}
                    </Link>{" "}
                    <span className="text-muted">
                      {timeAgo(comment.createdAt)}
                    </span>
                  </p>
                  <p className="mt-1 text-sm whitespace-pre-line">
                    {comment.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
