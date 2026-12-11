// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import type { Metadata } from "next";
import { Suspense } from "react";
import { AppBanner } from "@/components/app-banner";
import { LogInForm } from "./log-in-form";

export const metadata: Metadata = { title: "Log in" };

export default function LogInPage() {
  return (
    <main className="mx-auto grid w-full max-w-6xl items-stretch gap-16 px-4 py-12 lg:grid-cols-2">
      <section>
        <h1 className="font-heading text-4xl font-bold">Log in</h1>
        {/* The form reads ?next= from the address, so it waits inside Suspense */}
        <Suspense>
          <LogInForm />
        </Suspense>
      </section>
      {/* Green app card from the Figma design, hidden on phones */}
      <div className="hidden lg:flex">
        <AppBanner />
      </div>
    </main>
  );
}
