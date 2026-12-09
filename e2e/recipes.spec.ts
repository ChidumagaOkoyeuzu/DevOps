// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

// Creating, hiding, editing and deleting your own recipe

import { expect, test } from "@playwright/test";
import { newUsername, signUp } from "./helpers";

test("create a private recipe, then edit and delete it", async ({
  page,
  browser,
}) => {
  const title = `Pepper soup ${Date.now()}`;
  await signUp(page, newUsername("cook"));

  // A mistake first: the form keeps what was typed
  await page.goto("/recipes/new");
  await page.getByLabel("Tribe").selectOption("igbo");
  await page.locator('input[name="ingredientName"]').first().fill("goat meat");
  await page.locator('textarea[name="step"]').first().fill("Boil the meat");
  await page
    .getByRole("button", { name: /Publish recipe|Save changes/ })
    .click();
  await expect(page.locator("#title-error")).toBeVisible();
  await expect(
    page.locator('input[name="ingredientName"]').first(),
  ).toHaveValue("goat meat");

  // Then a private recipe
  await page.getByLabel("Recipe name").fill(title);
  await page.check('input[name="visibility"][value="private"]');
  await page
    .getByRole("button", { name: /Publish recipe|Save changes/ })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
  await expect(page.getByText("Private: only you can see this")).toBeVisible();
  const recipeUrl = page.url();

  // Nobody else can open it, and it's not in the list
  const guest = await browser.newPage();
  await guest.goto(recipeUrl);
  await expect(guest.getByText(title).filter({ visible: true })).toHaveCount(0);
  await guest.goto(`/recipes?q=${encodeURIComponent("Pepper soup")}`);
  await expect(guest.getByText(title).filter({ visible: true })).toHaveCount(0);
  await guest.close();

  // Edit: make it public
  await page.getByRole("link", { name: "Edit recipe" }).click();
  await expect(page).toHaveURL(/\/edit$/);
  // The app keeps the earlier Create form hidden in the page; use the one on show
  await page
    .getByLabel("Recipe name")
    .filter({ visible: true })
    .fill(`${title} (edited)`);
  await page.check('input[name="visibility"][value="public"]');
  await page
    .getByRole("button", { name: /Publish recipe|Save changes/ })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    `${title} (edited)`,
  );
  await expect(
    page.getByText("Private: only you can see this").filter({ visible: true }),
  ).toHaveCount(0);

  // Delete
  await page.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("button", { name: "Yes, delete" }).click();
  await expect(page).toHaveURL(/\/kitchen/);
  // Inside <main>: the page announcer for screen readers still says the old title
  await expect(
    page.locator("main").getByText(title).filter({ visible: true }),
  ).toHaveCount(0);
});
