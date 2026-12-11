// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import Link from "next/link";
import { Suspense } from "react";
import { AccountMenu, LogInLink } from "@/components/account-menu";
import { ICON_BUTTON, SearchIcon } from "@/components/icons";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-page">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-4 px-4 py-3">
        <Link
          href="/"
          className="font-heading text-2xl text-ink-strong"
          aria-label="Naija Kitchen home"
        >
          <span className="font-bold text-brand">naija</span>KITCHEN
        </Link>

        <div className="ml-auto flex items-center gap-1">
          {/* Search opens All recipes, where the search box and filters are */}
          <Link
            href="/recipes"
            aria-label="Search recipes"
            title="Search recipes"
            className={ICON_BUTTON}
          >
            <SearchIcon />
          </Link>
          <ThemeToggle />
          {/* Shows the profile icon first, then the account menu if logged in */}
          <Suspense fallback={<LogInLink />}>
            <AccountMenu />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
