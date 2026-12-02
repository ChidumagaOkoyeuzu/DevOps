// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

"use client";

import { startTransition, useActionState, useState } from "react";
import { updateProfile, type ProfileState } from "@/app/actions/account";
import { Avatar } from "@/components/avatar";
import type { ProfileSummary } from "@/lib/kitchen";

const INPUT = "h-11 w-full border border-field bg-surface px-3 text-sm";
const LABEL = "text-sm font-semibold";
const BUTTON =
  "h-11 bg-primary px-6 text-sm font-bold text-on-primary disabled:opacity-60";

// Submits without React's automatic form reset, so a failed save keeps
// everything the person typed (the reset would clear every field)
function keepValues(action: (formData: FormData) => void) {
  return (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => action(formData));
  };
}

function Saved({ when }: { when?: number }) {
  if (!when) return null;
  return (
    <p role="status" className="text-sm text-brand">
      Saved.
    </p>
  );
}

export function ProfileForm({ profile }: { profile: ProfileSummary }) {
  const [state, action, pending] = useActionState<ProfileState, FormData>(
    updateProfile,
    {},
  );
  const errors = state.errors ?? {};
  const [preview, setPreview] = useState<string | null>(null);
  const [remove, setRemove] = useState(false);
  const shown = preview ?? (remove ? null : profile.image);

  const fields = [
    ["firstName", "First name", profile.firstName, "given-name"],
    ["lastName", "Last name", profile.lastName, "family-name"],
    ["username", "Username", profile.username ?? "", "username"],
  ] as const;

  return (
    <form
      onSubmit={keepValues(action)}
      noValidate
      className="mt-6 flex flex-col gap-5"
    >
      <div className="flex flex-wrap items-center gap-5">
        {shown && preview ? (
          // eslint-disable-next-line @next/next/no-img-element -- a local preview, not a hosted image
          <img src={shown} alt="" className="size-24 object-cover" />
        ) : (
          <Avatar name={profile.firstName} image={shown} size={96} />
        )}
        <div className="flex flex-col gap-2">
          <label htmlFor="image" className={LABEL}>
            Profile picture
          </label>
          <input
            id="image"
            name="image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-describedby="image-error"
            onChange={(e) => {
              const file = e.target.files?.[0];
              setPreview(file ? URL.createObjectURL(file) : null);
              setRemove(false);
            }}
            className="text-sm file:mr-3 file:h-9 file:border file:border-field file:bg-surface file:px-3 file:font-semibold"
          />
          {profile.image && (
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                name="removeImage"
                checked={remove}
                onChange={(e) => {
                  setRemove(e.target.checked);
                  if (e.target.checked) setPreview(null);
                }}
                className="size-4 accent-primary"
              />
              Remove my picture
            </label>
          )}
          {errors.image && (
            <p id="image-error" className="text-xs text-danger">
              {errors.image}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {fields.map(([name, label, value, autoComplete]) => (
          <div
            key={name}
            className={`flex flex-col gap-2 ${name === "username" ? "sm:col-span-2" : ""}`}
          >
            <label htmlFor={name} className={LABEL}>
              {label}
            </label>
            <input
              id={name}
              name={name}
              defaultValue={value}
              autoComplete={autoComplete}
              aria-invalid={errors[name] ? true : undefined}
              aria-describedby={`${name}-error`}
              className={INPUT}
            />
            {errors[name] && (
              <p id={`${name}-error`} className="text-xs text-danger">
                {errors[name]}
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="bio" className={LABEL}>
          Bio
        </label>
        <textarea
          id="bio"
          name="bio"
          rows={3}
          maxLength={300}
          defaultValue={profile.bio ?? ""}
          placeholder="Where you cook, what you love to make"
          aria-describedby="bio-error"
          className={`${INPUT} h-auto py-2`}
        />
        {errors.bio && (
          <p id="bio-error" className="text-xs text-danger">
            {errors.bio}
          </p>
        )}
      </div>

      <div className="flex items-center gap-4">
        <button type="submit" disabled={pending} className={BUTTON}>
          {pending ? "Saving…" : "Save profile"}
        </button>
        <Saved when={state.saved} />
      </div>
    </form>
  );
}
