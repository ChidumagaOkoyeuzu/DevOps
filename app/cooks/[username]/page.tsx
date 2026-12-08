// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { RecipeGrid, RecipeGridSkeleton } from "@/components/recipe-card";
import { getCook } from "@/lib/kitchen";

export async function generateMetadata({
  params,
}: PageProps<"/cooks/[username]">): Promise<Metadata> {
  const { username } = await params;
  const cook = await getCook(username);
  return { title: cook?.name ?? "Cook" };
}

// Another cook's page: who they are and their public recipes
export default function CookPage({ params }: PageProps<"/cooks/[username]">) {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10">
      <Suspense fallback={<RecipeGridSkeleton />}>
        <Cook params={params} />
      </Suspense>
    </main>
  );
}

async function Cook({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  await connection();
  const cook = await getCook(username);
  if (!cook) notFound();
  return (
    <>
      <header className="flex flex-wrap items-center gap-6 border-b border-line pb-8">
        <Avatar name={cook.name} image={cook.image} size={96} />
        <div>
          <h1 className="text-4xl text-ink-strong">{cook.name}</h1>
          <p className="mt-1 text-xs text-muted">@{cook.username}</p>
          {cook.bio && <p className="mt-2 max-w-md text-sm">{cook.bio}</p>}
        </div>
      </header>
      <h2 className="mt-10 text-2xl text-ink-strong">
        Recipes{" "}
        <span className="font-sans text-xs font-normal text-muted">
          {cook.recipes.length}
        </span>
      </h2>
      <RecipeGrid
        recipes={cook.recipes}
        showAuthor={false}
        empty={<p>{cook.name} hasn&apos;t shared a public recipe yet.</p>}
      />
    </>
  );
}
