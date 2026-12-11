// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { RecipeForm } from "@/components/recipe-form/recipe-form";
import { getTribes } from "@/lib/kitchen";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Create a recipe" };

export default function NewRecipePage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "My kitchen", href: "/kitchen" },
          { label: "Create a recipe" },
        ]}
      />
      <h1 className="mt-6 text-4xl text-ink-strong">Create a recipe</h1>
      <p className="mt-2 text-sm text-muted">
        Share a dish from your kitchen. You can keep it private until it&apos;s
        ready.
      </p>
      <Suspense
        fallback={
          <div
            role="status"
            aria-label="Loading form"
            className="mt-8 h-96 animate-pulse bg-line"
          />
        }
      >
        <Form />
      </Suspense>
    </main>
  );
}

async function Form() {
  await connection();
  await requireUser("/recipes/new");
  const tribes = await getTribes();
  return <RecipeForm tribes={tribes} />;
}
