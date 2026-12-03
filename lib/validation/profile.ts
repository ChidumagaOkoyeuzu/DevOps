// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

// Reads and checks the edit profile form

export type ProfileInput = {
  firstName: string;
  lastName: string;
  username: string;
  bio: string;
};

export type ProfileErrors = Partial<
  Record<keyof ProfileInput | "image" | "form", string>
>;

const USERNAME_PATTERN = /^[a-zA-Z0-9_.]{3,30}$/; // same rule as sign up

function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export function parseProfileForm(formData: FormData): {
  input: ProfileInput;
  errors: ProfileErrors;
} {
  const input = {
    firstName: text(formData, "firstName"),
    lastName: text(formData, "lastName"),
    // Usernames are stored in lower case, like Better Auth does at sign up
    username: text(formData, "username").toLowerCase(),
    bio: text(formData, "bio"),
  };
  const errors: ProfileErrors = {};
  if (!input.firstName) errors.firstName = "Enter your first name";
  if (!input.lastName) errors.lastName = "Enter your last name";
  if (!USERNAME_PATTERN.test(input.username)) {
    errors.username = "3–30 characters: letters, numbers, _ or .";
  }
  if (input.bio.length > 300) errors.bio = "Keep your bio under 300 characters";
  return { input, errors };
}
