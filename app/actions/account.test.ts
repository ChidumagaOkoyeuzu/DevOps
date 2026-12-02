// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import { beforeEach, describe, expect, it, vi } from "vitest";
import { updatePreferences, updateProfile } from "./account";

// Pretend database and login, so this runs without a server
const db = vi.hoisted(() => ({
  user: { findFirst: vi.fn(), update: vi.fn() },
}));
vi.mock("@/lib/prisma", () => ({ prisma: db }));
vi.mock("@/lib/session", () => ({
  requireUser: vi.fn().mockResolvedValue({ id: "amara" }),
}));
vi.mock("next/cache", () => ({ refresh: vi.fn() }));

beforeEach(() => vi.clearAllMocks());

function profileForm(changes: Record<string, string> = {}) {
  const data = new FormData();
  const fields = {
    firstName: "Amara",
    lastName: "Okafor",
    username: "AmaraCooks",
    bio: "",
    ...changes,
  };
  for (const [name, value] of Object.entries(fields)) data.append(name, value);
  return data;
}

describe("updateProfile", () => {
  it("won't take someone else's username", async () => {
    db.user.findFirst.mockResolvedValue({ id: "chidi" });
    const state = await updateProfile({}, profileForm());
    expect(state.errors?.username).toMatch(/taken/);
    expect(db.user.update).not.toHaveBeenCalled();
  });

  it("saves your own profile, with the username in lower case", async () => {
    db.user.findFirst.mockResolvedValue(null);
    const state = await updateProfile({}, profileForm({ bio: "Home cook" }));
    expect(state.saved).toBeTypeOf("number");
    expect(db.user.update).toHaveBeenCalledWith({
      where: { id: "amara" },
      data: {
        firstName: "Amara",
        lastName: "Okafor",
        username: "amaracooks",
        bio: "Home cook",
      },
    });
  });

  it("removes the picture when asked", async () => {
    db.user.findFirst.mockResolvedValue(null);
    await updateProfile({}, profileForm({ removeImage: "on" }));
    expect(db.user.update.mock.calls[0][0].data.image).toBeNull();
  });

  it("rejects a picture that isn't a photo", async () => {
    db.user.findFirst.mockResolvedValue(null);
    const data = profileForm();
    data.append("image", new File(["x"], "notes.txt", { type: "text/plain" }));
    const state = await updateProfile({}, data);
    expect(state.errors?.image).toMatch(/JPG/);
  });
});

describe("updatePreferences", () => {
  function choices(units: string, theme: string) {
    const data = new FormData();
    data.append("units", units);
    data.append("theme", theme);
    return data;
  }

  it("saves units and theme", async () => {
    const state = await updatePreferences({}, choices("imperial", "dark"));
    expect(state.saved).toBeTypeOf("number");
    expect(db.user.update).toHaveBeenCalledWith({
      where: { id: "amara" },
      data: { units: "imperial", theme: "dark" },
    });
  });

  it("refuses anything else", async () => {
    const state = await updatePreferences({}, choices("stone", "purple"));
    expect(state.error).toBeTruthy();
    expect(db.user.update).not.toHaveBeenCalled();
  });
});
