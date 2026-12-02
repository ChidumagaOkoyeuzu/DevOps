// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

"use client";

import { startTransition, useActionState, useEffect, useState } from "react";
import {
  updatePreferences,
  updateProfile,
  type PreferencesState,
  type ProfileState,
} from "@/app/actions/account";
import { Avatar } from "@/components/avatar";
import type { ProfileSummary } from "@/lib/kitchen";
import { THEME_STORAGE_KEY } from "@/lib/theme";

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

export function PreferencesForm({
  units,
  theme,
}: {
  units: string;
  theme: string;
}) {
  const [state, action, pending] = useActionState<PreferencesState, FormData>(
    updatePreferences,
    {},
  );
  const [chosenTheme, setChosenTheme] = useState(theme);

  // Once saved, switch this browser to the chosen theme too
  useEffect(() => {
    if (!state.saved) return;
    document.documentElement.setAttribute("data-theme", chosenTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, chosenTheme);
    } catch {
      // storage blocked: the theme still changes for this visit
    }
  }, [state.saved, chosenTheme]);

  return (
    <form onSubmit={keepValues(action)} className="mt-6 flex flex-col gap-6">
      <fieldset className="flex flex-col gap-3">
        <legend className={LABEL}>Ingredient units</legend>
        {[
          ["metric", "Metric (g, kg, ml)"],
          ["imperial", "Imperial (oz, lb, fl oz)"],
        ].map(([value, label]) => (
          <label key={value} className="flex items-center gap-3 text-sm">
            <input
              type="radio"
              name="units"
              value={value}
              defaultChecked={units === value}
              className="size-5 accent-primary"
            />
            {label}
          </label>
        ))}
      </fieldset>
      <fieldset className="flex flex-col gap-3">
        <legend className={LABEL}>Theme</legend>
        {[
          ["light", "Light"],
          ["dark", "Dark"],
        ].map(([value, label]) => (
          <label key={value} className="flex items-center gap-3 text-sm">
            <input
              type="radio"
              name="theme"
              value={value}
              defaultChecked={theme === value}
              onChange={() => setChosenTheme(value)}
              className="size-5 accent-primary"
            />
            {label}
          </label>
        ))}
      </fieldset>
      {state.error && <p className="text-sm text-danger">{state.error}</p>}
      <div className="flex items-center gap-4">
        <button type="submit" disabled={pending} className={BUTTON}>
          {pending ? "Saving…" : "Save preferences"}
        </button>
        <Saved when={state.saved} />
      </div>
    </form>
  );
}
