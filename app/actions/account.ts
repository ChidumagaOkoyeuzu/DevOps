// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

"use server";

// Edit profile and profile picture

import { refresh } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { checkImage, hasFile, saveImage } from "@/lib/uploads";
import { parseProfileForm, type ProfileErrors } from "@/lib/validation/profile";

export type ProfileState = { errors?: ProfileErrors; saved?: number };

export async function updateProfile(
  _state: ProfileState,
  formData: FormData,
): Promise<ProfileState> {
  const user = await requireUser("/account");
  const { input, errors } = parseProfileForm(formData);

  const taken = await prisma.user.findFirst({
    where: { username: input.username, NOT: { id: user.id } },
    select: { id: true },
  });
  if (taken) errors.username = "That username is taken. Try another.";

  const picture = formData.get("image");
  if (hasFile(picture)) {
    const problem = checkImage(picture);
    if (problem) errors.image = problem;
  }
  if (Object.keys(errors).length > 0) return { errors };

  let image: string | null | undefined; // undefined = leave as it is
  if (hasFile(picture)) image = await saveImage(picture, "avatars");
  else if (formData.get("removeImage") === "on") image = null;

  await prisma.user.update({
    where: { id: user.id },
    data: {
      firstName: input.firstName,
      lastName: input.lastName,
      username: input.username,
      bio: input.bio || null,
      ...(image !== undefined && { image }),
    },
  });
  refresh();
  return { saved: Date.now() };
}
