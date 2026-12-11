// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

// Sign up, log in and profiles against a real database, through Better Auth itself

import { beforeEach, describe, expect, it, vi } from "vitest";
import { updateProfile } from "@/app/actions/account";
import { GET as health } from "@/app/api/health/route";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { makeUser, resetDatabase } from "./helpers";

const login = vi.hoisted(() => ({ userId: "amara" }));
vi.mock("@/lib/session", () => ({
  requireUser: async () => ({ id: login.userId }),
}));
vi.mock("next/cache", () => ({ refresh: () => {} }));

const amara = {
  name: "Amara",
  lastName: "Okafor",
  username: "AmaraCooks",
  email: "amara@example.com",
  password: "jollof-rice-2026",
};

beforeEach(async () => {
  await resetDatabase();
});

describe("sign up and log in", () => {
  it("creates the account with a lower-case username and a hashed password", async () => {
    await auth.api.signUpEmail({ body: amara });
    const user = await prisma.user.findUniqueOrThrow({
      where: { email: "amara@example.com" },
      include: { accounts: true },
    });
    expect(user.username).toBe("amaracooks");
    expect(user.firstName).toBe("Amara");
    expect(user.marketingEmails).toBe(false);
    expect(user.accounts[0].password).not.toContain("jollof"); // never stored as typed
  });

  it("logs in with the username and the right password only", async () => {
    await auth.api.signUpEmail({ body: amara });
    const ok = await auth.api.signInUsername({
      body: { username: "amaracooks", password: amara.password },
    });
    expect(ok?.user.email).toBe("amara@example.com");
    await expect(
      auth.api.signInUsername({
        body: { username: "amaracooks", password: "wrong-password" },
      }),
    ).rejects.toThrow();
  });

  it("won't give two people the same username", async () => {
    await auth.api.signUpEmail({ body: amara });
    await expect(
      auth.api.signUpEmail({
        body: { ...amara, email: "someone@example.com" },
      }),
    ).rejects.toThrow();
    expect(await prisma.user.count()).toBe(1);
  });
});

describe("edit profile", () => {
  it("won't take a username someone else has", async () => {
    await makeUser("amara");
    await makeUser("chidi");
    const form = new FormData();
    form.append("firstName", "Amara");
    form.append("lastName", "Okafor");
    form.append("username", "Chidi");
    const state = await updateProfile({}, form);
    expect(state.errors?.username).toMatch(/taken/);
    const unchanged = await prisma.user.findUniqueOrThrow({
      where: { id: "amara" },
    });
    expect(unchanged.username).toBe("amara");
  });
});

describe("health check", () => {
  it("reports the database is up", async () => {
    const response = await health();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "ok", database: "ok" });
  });
});
