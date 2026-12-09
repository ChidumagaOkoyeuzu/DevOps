// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

// Sign up, log out, log in, and coming back to the page you wanted

import { expect, test } from "@playwright/test";
import { logIn, newUsername, signUp } from "./helpers";

test("sign up, log out and log back in", async ({ page }) => {
  const username = newUsername();
  await signUp(page, username);

  await page.getByLabel("Account menu").click();
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page.getByLabel("Log in or sign up")).toBeVisible();

  await logIn(page, username, "password-123");
});

test("logging in from a protected page goes back to it", async ({ page }) => {
  const username = newUsername();
  await signUp(page, username);
  await page.getByLabel("Account menu").click();
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page.getByLabel("Log in or sign up")).toBeVisible();

  await page.goto("/kitchen");
  await page.getByLabel("Email or username").fill(username);
  await page.getByLabel("Password").fill("password-123");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/kitchen$/);
});

test("a wrong password shows a message and keeps the username", async ({
  page,
}) => {
  await page.goto("/log-in");
  await page.getByLabel("Email or username").fill("nobody-here");
  await page.getByLabel("Password").fill("wrong-password");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.locator("main").getByRole("alert")).toBeVisible();
  await expect(page.getByLabel("Email or username")).toHaveValue("nobody-here");
});

test("dark mode switches and stays after a reload", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Switch between light and dark mode").click();
  const theme = await page.locator("html").getAttribute("data-theme");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme!);
});
