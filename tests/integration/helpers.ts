// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

// Shared set-up for the integration tests

import { prisma } from "@/lib/prisma";

// Empties every table, children first
export async function resetDatabase() {
  await prisma.$transaction([
    prisma.comment.deleteMany(),
    prisma.like.deleteMany(),
    prisma.favourite.deleteMany(),
    prisma.photo.deleteMany(),
    prisma.ingredient.deleteMany(),
    prisma.step.deleteMany(),
    prisma.recipe.deleteMany(),
    prisma.tribe.deleteMany(),
    prisma.session.deleteMany(),
    prisma.account.deleteMany(),
    prisma.verification.deleteMany(),
    prisma.user.deleteMany(),
  ]);
}

export async function makeUser(username: string) {
  return prisma.user.create({
    data: {
      id: username,
      firstName: username,
      lastName: "Test",
      username,
      email: `${username}@example.com`,
    },
  });
}

export async function makeTribe(slug = "yoruba", name = "Yoruba") {
  return prisma.tribe.create({ data: { slug, name } });
}

// A filled-in create recipe form, like the browser sends
export function recipeForm(changes: Record<string, string> = {}): FormData {
  const fields: Record<string, string> = {
    title: "Egusi soup",
    tribe: "yoruba",
    prepMinutes: "20",
    cookMinutes: "40",
    servings: "4",
    visibility: "public",
    ...changes,
  };
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.append(name, value);
  for (const name of ["ground egusi", "palm oil"]) {
    data.append("ingredientQuantity", "");
    data.append("ingredientUnit", "");
    data.append("ingredientName", name);
  }
  data.append("step", "Fry the egusi");
  data.append("step", "Add the stock");
  return data;
}
