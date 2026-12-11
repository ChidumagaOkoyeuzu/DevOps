// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

// Save, like, rate and comment on someone else's recipe

import { expect, test } from "@playwright/test";
import { newUsername, signUp } from "./helpers";

test("save, like, rate and comment on a recipe", async ({ page }) => {
  await signUp(page, newUsername("fan"));
  await page.goto("/recipes?q=suya");
  await page.locator("main ul li a[href^='/recipes/']").first().click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Suya");
  const recipeUrl = page.url();

  // Save: it shows on My kitchen
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("button", { name: "Saved" })).toBeVisible();

  // Like: the count goes up by one
  const like = page.getByRole("button", { name: /^Like · \d+$/ });
  const before = Number((await like.innerText()).split("·")[1]);
  await like.click();
  await expect(
    page.getByRole("button", { name: `Liked · ${before + 1}` }),
  ).toBeVisible();

  // Rate: four stars
  await page.getByRole("button", { name: "4 stars" }).click();
  await expect(page.getByText("Your rating")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "4 stars" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  // Comment, edit it, then delete it
  const text = `Lovely suya ${Date.now()}`;
  await page.getByLabel("Add a comment").fill(text);
  await page.getByRole("button", { name: "Post comment" }).click();
  await expect(page.getByText(text)).toBeVisible();
  await page.getByRole("button", { name: "Edit your comment" }).click();
  await page.getByLabel("Edit your comment").fill(`${text} (edited)`);
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText(`${text} (edited)`)).toBeVisible();

  // My kitchen shows the saved recipe and the comment
  await page.goto("/kitchen");
  await expect(page.locator("#favourites")).toContainText("Suya");
  await expect(page.getByText(`${text} (edited)`)).toBeVisible();

  await page.goto(recipeUrl);
  await page.getByRole("button", { name: "Delete your comment" }).click();
  await expect(
    page.getByText(`${text} (edited)`).filter({ visible: true }),
  ).toHaveCount(0);
});

test("a guest is asked to log in to save, like, rate or comment", async ({
  page,
}) => {
  await page.goto("/recipes?q=suya");
  await page.locator("main ul li a[href^='/recipes/']").first().click();
  await expect(
    page.getByRole("link", { name: "Log in to rate this recipe" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Save", exact: true }),
  ).toHaveAttribute("href", /\/log-in\?next=/);
  await expect(page.getByText("to join the conversation")).toBeVisible();
});
