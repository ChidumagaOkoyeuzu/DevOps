// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

// What a guest sees. Tagged @live: these only read, so the live checks
// can run them against the real site every hour.

import { expect, test } from "@playwright/test";

test.describe("browsing as a guest", { tag: "@live" }, () => {
  test("the health check says the app and database are up", async ({
    request,
  }) => {
    const response = await request.get("/api/health");
    expect(response.ok()).toBe(true);
    expect(await response.json()).toEqual({ status: "ok", database: "ok" });
  });

  test("home page shows the tribes", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("link", { name: /Yoruba/ }).first(),
    ).toBeVisible();
    await expect(page.getByText("Download our app")).toBeVisible();
  });

  test("All recipes lists recipes and opens one", async ({ page }) => {
    await page.goto("/recipes");
    const cards = page.locator("main ul li a[href^='/recipes/']");
    await expect(cards.first()).toBeVisible();
    expect(await cards.count()).toBeLessThanOrEqual(9);
    const title = (await cards.first().locator("h2").innerText()).trim();
    await cards.first().click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
    await expect(
      page.getByRole("heading", { name: "Ingredients" }),
    ).toBeVisible();
    await expect(page).toHaveTitle(new RegExp(title));
  });

  test("search and the tribe filter narrow the list", async ({ page }) => {
    await page.goto("/recipes?q=egusi");
    await expect(page.locator("main")).toContainText(/egusi/i);
    await page.goto("/recipes?tribe=hausa");
    const tribes = await page
      .locator("main ul li a[href^='/recipes/']")
      .allInnerTexts();
    expect(tribes.length).toBeGreaterThan(0);
    for (const card of tribes) expect(card).toContain("Hausa");
  });

  test("a guest is sent to log in from My kitchen", async ({ page }) => {
    await page.goto("/kitchen");
    await expect(page).toHaveURL(/\/log-in\?next=%2Fkitchen/);
  });
});
