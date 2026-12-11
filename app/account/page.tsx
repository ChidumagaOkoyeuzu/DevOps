// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { getProfileById } from "@/lib/kitchen";
import { requireUser } from "@/lib/session";
import { PreferencesForm, ProfileForm } from "./account-forms";

export const metadata: Metadata = { title: "Edit profile" };

export default function AccountPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: "My kitchen", href: "/kitchen" },
          { label: "Edit profile" },
        ]}
      />
      <Suspense
        fallback={
          <div
            role="status"
            aria-label="Loading profile"
            className="mt-8 h-96 animate-pulse bg-line"
          />
        }
      >
        <Account />
      </Suspense>
    </main>
  );
}

async function Account() {
  await connection();
  const user = await requireUser("/account");
  const profile = await getProfileById(user.id);
  if (!profile) return null;
  return (
    <>
      <h1 className="mt-6 text-4xl text-ink-strong">Edit profile</h1>
      <ProfileForm profile={profile} />
      <section
        id="preferences"
        aria-labelledby="preferences-heading"
        className="mt-14 scroll-mt-20 border-t border-line pt-10"
      >
        <h2 id="preferences-heading" className="text-2xl text-ink-strong">
          Preferences
        </h2>
        <PreferencesForm units={profile.units} theme={profile.theme} />
      </section>
    </>
  );
}
