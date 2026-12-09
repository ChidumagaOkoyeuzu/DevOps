// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { RecipeForm } from "@/components/recipe-form/recipe-form";
import { getRecipeForEdit, getTribes } from "@/lib/kitchen";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Edit recipe" };

type EditRecipePageProps = {
  params: Promise<{ id: string }>;
};

export default function EditRecipePage({ params }: EditRecipePageProps) {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">
      <Suspense
        fallback={
          <div
            role="status"
            aria-label="Loading form"
            className="h-96 animate-pulse bg-line"
          />
        }
      >
        <Edit params={params} />
      </Suspense>
    </main>
  );
}

async function Edit({ params }: EditRecipePageProps) {
  const { id } = await params;
  await connection();

  const user = await requireUser(`/recipes/${id}/edit`);

  const [recipe, tribes] = await Promise.all([
    getRecipeForEdit(id, user.id),
    getTribes(),
  ]);

  if (!recipe) notFound();

  return (
    <>
      <Breadcrumbs
        items={[
          { label: "My kitchen", href: "/kitchen" },
          { label: recipe.title, href: `/recipes/${recipe.id}` },
          { label: "Edit" },
        ]}
      />

      <h1 className="mt-6 text-4xl text-ink-strong">Edit recipe</h1>

      <RecipeForm tribes={tribes} recipe={recipe} />
    </>
  );
}
