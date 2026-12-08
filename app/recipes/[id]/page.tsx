// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import type { Metadata } from "next";
import { connection } from "next/server";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { ThumbsUpIcon } from "@/components/icons";
import { SearchBox } from "@/components/search-box";
import { Stars } from "@/components/stars";
import { formatIngredient, formatMinutes } from "@/lib/format";
import { ratingsLabel } from "@/lib/ratings";
import { dietaryLabel } from "@/lib/recipes/dietary";
import { getRecipeForViewer, getRecipeTabTitle } from "@/lib/recipes/recipes";
import { getCurrentUser } from "@/lib/session";
import { timeAgo } from "@/lib/time";
import { inUnits } from "@/lib/units";
import { CommentForm, OwnComment } from "./comments";
import { OwnerActions } from "./owner-actions";
import { RateStars, SaveAndLike } from "./recipe-actions";

export async function generateMetadata({
  params,
}: PageProps<"/recipes/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: await getRecipeTabTitle(id) };
}

export default function RecipePage({ params }: PageProps<"/recipes/[id]">) {
  return (
    <Suspense fallback={<RecipeSkeleton />}>
      {/* The recipe depends on the address and who's logged in, so it streams in */}
      <Recipe params={params} />
    </Suspense>
  );
}

async function Recipe({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connection();
  const viewer = await getCurrentUser();
  const recipe = await getRecipeForViewer(id, viewer?.id ?? null);
  if (!recipe) notFound();

  const [mainPhoto, ...morePhotos] = recipe.photos;
  const facts = [
    { label: "Prepare", value: formatMinutes(recipe.prepMinutes) },
    { label: "Cook", value: formatMinutes(recipe.cookMinutes) },
    {
      label: "Serves",
      value: recipe.servings ? `Serves ${recipe.servings}` : null,
    },
  ].filter((fact) => fact.value);
  const units = viewer?.units ?? "metric";
  const logInHref = `/log-in?next=${encodeURIComponent(`/recipes/${id}`)}`;

  return (
    <article className="mx-auto w-full max-w-5xl px-4 py-10">
      <div className="mx-auto max-w-md">
        <SearchBox showLabel />
      </div>

      {/* Title, rating and owner buttons */}
      <header className="mt-10 flex flex-wrap items-start justify-between gap-6">
        <div>
          <h1 className="text-4xl text-ink-strong sm:text-5xl">
            {recipe.title}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <Stars value={recipe.averageRating} />
            <span>
              {recipe.averageRating ?? "No ratings yet"}
              {recipe.ratingCount > 0 && (
                <> | {ratingsLabel(recipe.ratingCount)}</>
              )}
            </span>
            {!recipe.isPublic && (
              <span className="ml-2 bg-footer px-3 py-1 font-semibold text-white">
                Private: only you can see this
              </span>
            )}
          </div>
          <div className="mt-2">
            {viewer ? (
              <RateStars recipeId={recipe.id} current={recipe.viewerStars} />
            ) : (
              <Link href={logInHref} className="text-xs underline">
                Log in to rate this recipe
              </Link>
            )}
          </div>
        </div>
        {recipe.isOwn && <OwnerActions recipeId={recipe.id} />}
      </header>

      {/* Photo on the left, quick facts on the right */}
      <div className="mt-6 grid gap-6 md:grid-cols-[2fr_1fr]">
        <div className="relative aspect-video w-full overflow-hidden bg-line">
          {mainPhoto && (
            <Image
              src={mainPhoto.url}
              alt={recipe.title}
              fill
              priority
              sizes="(min-width: 1024px) 680px, 100vw"
              unoptimized={mainPhoto.url.startsWith("/uploads/")}
              className="object-cover"
            />
          )}
        </div>
        <aside className="flex flex-col gap-5">
          {viewer ? (
            <SaveAndLike
              recipeId={recipe.id}
              saved={recipe.viewerSaved}
              liked={recipe.viewerLiked}
              likeCount={recipe.likeCount}
            />
          ) : (
            // Guests see the same two buttons; they lead to log in
            <div className="flex flex-col gap-3">
              <Link
                href={logInHref}
                title="Log in to save recipes"
                className="inline-flex h-10 items-center justify-center gap-2 border border-primary text-sm font-semibold"
              >
                <span aria-hidden="true">+</span> Save
              </Link>
              <Link
                href={logInHref}
                title="Log in to like recipes"
                aria-label={`Like (${recipe.likeCount} likes). Log in first`}
                className="inline-flex h-10 items-center justify-center gap-2 border border-primary text-sm font-semibold"
              >
                <ThumbsUpIcon /> Like · {recipe.likeCount}
              </Link>
            </div>
          )}
          <dl className="flex flex-col gap-4">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt className="font-heading font-bold text-ink-strong">
                  {fact.label}
                </dt>
                <dd className="mt-1 text-sm text-muted">{fact.value}</dd>
              </div>
            ))}
            {recipe.dietary.length > 0 && (
              <div>
                <dt className="font-heading font-bold text-ink-strong">
                  Dietary
                </dt>
                <dd className="mt-1">
                  <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
                    {recipe.dietary.map((tag) => (
                      <li key={tag}>
                        <Link
                          href={`/recipes?dietary=${tag}`}
                          className="underline underline-offset-2"
                        >
                          {dietaryLabel(tag)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}
          </dl>
        </aside>
      </div>

      {morePhotos.length > 0 && (
        <div className="mt-3 grid grid-cols-3 gap-3 md:w-2/3">
          {morePhotos.map((photo) => (
            <div key={photo.url} className="relative aspect-video bg-line">
              <Image
                src={photo.url}
                alt=""
                fill
                sizes="(min-width: 640px) 25vw, 33vw"
                unoptimized={photo.url.startsWith("/uploads/")}
                className="object-cover"
              />
            </div>
          ))}
        </div>
      )}

      {/* Author, tribe and description */}
      <p className="mt-6 flex items-center gap-3 text-sm">
        <Avatar name={recipe.authorName} image={recipe.authorImage} size={44} />
        <span>
          By{" "}
          {recipe.authorUsername ? (
            <Link
              href={`/cooks/${recipe.authorUsername}`}
              className="font-semibold underline underline-offset-2"
            >
              {recipe.authorName}
            </Link>
          ) : (
            recipe.authorName
          )}{" "}
          ·{" "}
          <Link
            href={`/tribes/${recipe.tribeSlug}`}
            className="underline underline-offset-2"
          >
            {recipe.tribeName}
          </Link>
        </span>
      </p>
      {recipe.description && (
        <p className="mt-6 max-w-3xl text-sm leading-7">{recipe.description}</p>
      )}

      {/* Ingredients and method */}
      <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-[1fr_2fr]">
        <section
          aria-labelledby="ingredients-heading"
          className="md:border-r md:border-line md:pr-8"
        >
          <h2 id="ingredients-heading" className="text-2xl text-ink-strong">
            Ingredients
          </h2>
          {units === "imperial" && (
            <p className="mt-2 text-xs text-muted">
              Shown in imperial units.{" "}
              <Link href="/account#preferences" className="underline">
                Change
              </Link>
            </p>
          )}
          <ul className="mt-5 space-y-3 text-sm">
            {recipe.ingredients.map((ingredient, index) => (
              <li key={index}>
                {formatIngredient(inUnits(ingredient, units))}
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="method-heading">
          <h2 id="method-heading" className="text-2xl text-ink-strong">
            Method
          </h2>
          <ol className="mt-5 space-y-6">
            {recipe.steps.map((step, index) => (
              <li key={index} className="flex items-start gap-4">
                <span
                  aria-hidden="true"
                  className="font-heading text-2xl font-bold text-muted"
                >
                  {index + 1}
                </span>
                <p className="pt-1 text-sm leading-7">{step}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* Comments */}
      <section
        id="comments"
        aria-labelledby="comments-heading"
        className="mt-14 max-w-3xl scroll-mt-20"
      >
        <h2 id="comments-heading" className="text-2xl text-ink-strong">
          Comments{" "}
          <span className="font-sans text-xs font-normal text-muted">
            {recipe.comments.length}{" "}
            {recipe.comments.length === 1 ? "comment" : "comments"}
          </span>
        </h2>
        {viewer ? (
          <CommentForm
            recipeId={recipe.id}
            viewerName={viewer.firstName}
            viewerImage={viewer.image}
          />
        ) : (
          <p className="mt-4 text-sm">
            <Link href={logInHref} className="text-brand underline">
              Log in
            </Link>{" "}
            to join the conversation.
          </p>
        )}
        <ul className="mt-6 divide-y divide-line border-t border-line">
          {recipe.comments.map((comment) => (
            <li key={comment.id} className="flex gap-3 py-4">
              <Avatar
                name={comment.authorName}
                image={comment.authorImage}
                size={32}
              />
              <div className="flex-1">
                <p className="text-xs">
                  <span className="font-semibold">
                    {comment.authorName}
                    {comment.isOwn && " (you)"}
                  </span>{" "}
                  <span className="text-muted">
                    {timeAgo(comment.createdAt)}
                    {comment.edited && " · edited"}
                  </span>
                </p>
                {comment.isOwn ? (
                  <OwnComment id={comment.id} body={comment.body} />
                ) : (
                  <p className="mt-1 text-sm whitespace-pre-line">
                    {comment.body}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}

// Loading skeleton
function RecipeSkeleton() {
  return (
    <div
      aria-label="Loading recipe"
      className="mx-auto w-full max-w-5xl animate-pulse px-4 py-10"
    >
      <div className="h-12 w-3/4 bg-line" />
      <div className="mt-4 h-4 w-1/3 bg-line" />
      <div className="mt-8 aspect-video w-2/3 bg-line" />
    </div>
  );
}
