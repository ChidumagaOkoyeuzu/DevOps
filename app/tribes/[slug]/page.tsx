// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { RecipeGrid, RecipeGridSkeleton } from "@/components/recipe-card";
import { getTribe } from "@/lib/kitchen";

export async function generateMetadata({
  params,
}: PageProps<"/tribes/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const tribe = await getTribe(slug);
  return { title: tribe ? `${tribe.name} recipes` : "Tribe" };
}

// A page for each tribe: what it's known for and its recipes
export default function TribePage({ params }: PageProps<"/tribes/[slug]">) {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10">
      <Suspense fallback={<RecipeGridSkeleton />}>
        <Tribe params={params} />
      </Suspense>
    </main>
  );
}

async function Tribe({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await connection();
  const tribe = await getTribe(slug);
  if (!tribe) notFound();
  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Recipes", href: "/recipes" },
          { label: tribe.name },
        ]}
      />
      <h1 className="mt-6 text-4xl text-ink-strong">{tribe.name} recipes</h1>
      {tribe.description && (
        <p className="mt-3 max-w-2xl text-muted">{tribe.description}</p>
      )}
      <RecipeGrid
        recipes={tribe.recipes}
        empty={
          <p>
            No {tribe.name} recipes yet.{" "}
            <Link href="/recipes/new" className="text-brand underline">
              Be the first to share one
            </Link>
            .
          </p>
        }
      />
    </>
  );
}
