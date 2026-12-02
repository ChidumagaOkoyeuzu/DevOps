// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import Image from "next/image";
import { AppBadges } from "@/components/app-badges";

// The green "app coming soon" card, only on the log in page (Figma)
export function AppBanner() {
  return (
    <aside
      aria-label="Naija Kitchen app"
      className="flex flex-1 flex-col gap-6 rounded-[14px] bg-brand-deep p-8 text-white"
    >
      <div className="relative min-h-56 flex-1 overflow-hidden rounded-[14px]">
        <Image
          src="/images/jollof-banner.jpg"
          alt="A pan of jollof rice with goat meat"
          fill
          sizes="(min-width: 1024px) 40vw, 100vw"
          className="object-cover"
        />
      </div>
      <div>
        <h2 className="text-3xl leading-tight">
          Your favourite delicacies at your fingertips
        </h2>
        <p className="mt-3 text-sm text-white/90">
          Choose your meals, save your favourites and cook along from your
          phone. The Naija Kitchen app is coming soon.
        </p>
      </div>
      <AppBadges />
    </aside>
  );
}
