// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import { describe, expect, it } from "vitest";
import { parseProfileForm } from "./profile";

function form(fields: [string, string][]): FormData {
  const data = new FormData();
  for (const [name, value] of fields) data.append(name, value);
  return data;
}

describe("parseProfileForm", () => {
  it("reads a good profile, lower-casing the username", () => {
    const { input, errors } = parseProfileForm(
      form([
        ["firstName", "Amara"],
        ["lastName", "Okafor"],
        ["username", "AmaraCooks"],
        ["bio", " Home cook "],
      ]),
    );
    expect(errors).toEqual({});
    expect(input).toEqual({
      firstName: "Amara",
      lastName: "Okafor",
      username: "amaracooks",
      bio: "Home cook",
    });
  });

  it("explains what's wrong", () => {
    const { errors } = parseProfileForm(
      form([
        ["username", "a!"],
        ["bio", "b".repeat(301)],
      ]),
    );
    expect(Object.keys(errors).sort()).toEqual([
      "bio",
      "firstName",
      "lastName",
      "username",
    ]);
  });
});
