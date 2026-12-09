// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

// Automatic accessibility checks (axe): contrast, labels, landmarks, headings.
// They catch about half of the problems; keyboard and screen reader checks are by hand.

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { DEMO, logIn } from "./helpers";

const WCAG = ["wcag2a", "wcag2aa", "wcag21aa", "best-practice"];

async function problems(page: import("@playwright/test").Page) {
  const result = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  // The rule id and where it is, so a failure says what to fix
  return result.violations.map(
    (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
  );
}

test.describe("pages a guest sees", () => {
  for (const path of ["/", "/recipes", "/log-in", "/sign-up", "/terms"]) {
    test(`${path} has no accessibility problems`, async ({ page }) => {
      await page.goto(path);
      expect(await problems(page)).toEqual([]);
    });
  }

  test("a recipe page has no accessibility problems", async ({ page }) => {
    await page.goto("/recipes");
    await page.locator("main ul li a[href^='/recipes/']").first().click();
    await page.waitForURL(/\/recipes\/[^/]+$/);
    await expect(page.locator(".animate-pulse")).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await problems(page)).toEqual([]);
  });
});

test("member pages have no accessibility problems, in light and dark mode", async ({
  page,
}) => {
  await logIn(page, DEMO.username, DEMO.password);
  for (const theme of ["light", "dark"]) {
    for (const path of ["/kitchen", "/recipes/new", "/account", "/recipes"]) {
      await page.goto(path);
      await expect(
        page.getByRole("heading", { level: 1 }),
        `${theme} ${path} should have an h1`,
      ).toBeVisible();
      await page.evaluate((t) => {
        document.documentElement.setAttribute("data-theme", t);
      }, theme);
      expect(await problems(page), `${theme} ${path}`).toEqual([]);
    }
  }
});
