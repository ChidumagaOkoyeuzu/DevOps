// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import { expect, type Page } from "@playwright/test";

// The demo cook from prisma/seed.ts (only exists on a local or CI database)
export const DEMO = { username: "amaraokafor", password: "password123" };

// A username nobody has used yet, so tests can run again on the same database
export function newUsername(prefix = "e2e"): string {
  return `${prefix}${Date.now().toString(36)}`;
}

export async function logIn(page: Page, username: string, password: string) {
  await page.goto("/log-in");
  await page.getByLabel("Email or username").fill(username);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByLabel("Account menu")).toBeVisible();
}

export async function signUp(page: Page, username: string) {
  await page.goto("/sign-up");
  await page.getByLabel("First name").fill("Test");
  await page.getByLabel("Last name").fill("Cook");
  await page.getByLabel("Username").fill(username);
  await page
    .getByLabel("Email", { exact: true })
    .fill(`${username}@example.com`);
  await page.getByLabel("Password", { exact: true }).fill("password-123");
  await page.getByLabel("Confirm password").fill("password-123");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByLabel("Account menu")).toBeVisible();
}
