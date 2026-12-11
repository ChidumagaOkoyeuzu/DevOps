// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)
import "dotenv/config";
import { hashPassword } from "better-auth/crypto";
import { prisma } from "@/lib/prisma";
import { SEED_AUTHOR, SEED_RECIPES, SEED_TRIBES } from "./seed-data";
import {
  SEED_COMMENTS,
  SEED_DIETARY,
  SEED_LIKES,
  SEED_MEMBERS,
  SEED_RATINGS,
} from "./seed-community";

// Some starter recipes are shared by community members instead of the team account
const RECIPE_AUTHORS: Record<string, string> = {
  "Egusi Soup": "seed-chidi",
  "Puff Puff": "seed-funke",
  "Chin Chin": "seed-tunde",
  Abacha: "seed-chidi",
  "Peppered Turkey": "seed-amara",
  "Moi Moi": "seed-amara",
  "Efo Riro": "seed-amara",
};

// A demo login for trying the app: Amara has recipes, saves, ratings and
// comments. Only on your own database: the "Seed the demo data" workflow
// skips it on staging and live, so no known password is ever online.
const DEMO_LOGIN = {
  userId: "seed-amara",
  email: "amara@naijakitchen.example",
  password: "password123",
};

async function main() {
  for (const tribe of SEED_TRIBES) {
    await prisma.tribe.upsert({
      where: { slug: tribe.slug },
      update: { name: tribe.name, description: tribe.description },
      create: tribe,
    });
  }

  await prisma.user.upsert({
    where: { id: SEED_AUTHOR.id },
    update: {},
    create: SEED_AUTHOR,
  });

  for (const member of SEED_MEMBERS) {
    await prisma.user.upsert({
      where: { id: member.id },
      update: { bio: member.bio },
      create: member,
    });
  }

  const demoLogin = process.env.SEED_SKIP_DEMO_LOGIN !== "true";
  if (demoLogin) {
    const password = await hashPassword(DEMO_LOGIN.password);
    await prisma.account.upsert({
      where: { id: `${DEMO_LOGIN.userId}-credential` },
      update: { password },
      create: {
        id: `${DEMO_LOGIN.userId}-credential`,
        userId: DEMO_LOGIN.userId,
        accountId: DEMO_LOGIN.userId,
        providerId: "credential", // email + password, as Better Auth stores it
        password,
      },
    });
  }

  const seedIds = [SEED_AUTHOR.id, ...SEED_MEMBERS.map((member) => member.id)];
  await prisma.recipe.deleteMany({ where: { authorId: { in: seedIds } } });

  for (const recipe of SEED_RECIPES) {
    await prisma.recipe.create({
      data: {
        title: recipe.title,
        description: recipe.description,
        prepMinutes: recipe.prepMinutes,
        cookMinutes: recipe.cookMinutes,
        servings: recipe.servings,
        isPublic: true,
        dietary: SEED_DIETARY[recipe.title] ?? [],
        author: {
          connect: { id: RECIPE_AUTHORS[recipe.title] ?? SEED_AUTHOR.id },
        },
        tribe: { connect: { slug: recipe.tribe } },
        photos: {
          create: [{ url: `/images/recipes/${recipe.photo}`, position: 0 }],
        },
        ingredients: {
          create: recipe.ingredients.map((ingredient, position) => ({
            position,
            ...ingredient,
          })),
        },
        steps: {
          create: recipe.steps.map((instruction, position) => ({
            position,
            instruction,
          })),
        },
      },
    });
  }

  await seedActivity();

  console.log(
    `Seeded ${SEED_TRIBES.length} tribes and ${SEED_RECIPES.length} recipes`,
  );
  if (demoLogin) {
    console.log(
      `Demo login: ${DEMO_LOGIN.email} (or amaraokafor) / ${DEMO_LOGIN.password}`,
    );
  }
}

// Ratings, likes, saves and comments from the starter members
async function seedActivity() {
  const recipes = await prisma.recipe.findMany({
    select: { id: true, title: true },
  });
  const idOf = new Map(recipes.map((recipe) => [recipe.title, recipe.id]));

  for (const [title, stars] of Object.entries(SEED_RATINGS)) {
    const recipeId = idOf.get(title);
    if (!recipeId) continue;
    await prisma.rating.createMany({
      data: stars.map((value, index) => ({
        recipeId,
        userId: SEED_MEMBERS[index].id,
        stars: value,
      })),
    });
  }

  for (const [title, members] of Object.entries(SEED_LIKES)) {
    const recipeId = idOf.get(title);
    if (!recipeId) continue;
    const data = members.map((index) => ({
      recipeId,
      userId: SEED_MEMBERS[index].id,
    }));
    await prisma.like.createMany({ data });
    await prisma.favourite.createMany({ data });
  }

  for (const comment of SEED_COMMENTS) {
    const recipeId = idOf.get(comment.recipe);
    if (!recipeId) continue;
    const createdAt = new Date(Date.now() - comment.daysAgo * 86_400_000);
    await prisma.comment.create({
      data: {
        recipeId,
        userId: SEED_MEMBERS[comment.member].id,
        body: comment.body,
        createdAt,
        updatedAt: createdAt, // so starter comments don't show as edited
      },
    });
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
