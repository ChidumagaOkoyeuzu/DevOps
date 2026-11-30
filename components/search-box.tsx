// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import { SearchIcon } from "@/components/icons";

// A search box that opens All recipes with the search filled in.
// It's a plain form, so it works before JavaScript loads.
export function SearchBox({
  defaultValue = "",
  label = "Search",
  placeholder = "Recipes, ingredients and more…",
  showLabel = false,
  children,
}: {
  defaultValue?: string;
  label?: string;
  placeholder?: string;
  showLabel?: boolean;
  children?: React.ReactNode; // hidden inputs that keep other filters
}) {
  return (
    <form
      action="/recipes"
      role="search"
      className="flex w-full items-center gap-4"
    >
      <label
        htmlFor="search"
        className={showLabel ? "text-sm font-semibold" : "sr-only"}
      >
        {label}
      </label>
      <div className="relative flex-1">
        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input
          id="search"
          name="q"
          type="search"
          defaultValue={defaultValue}
          placeholder={placeholder}
          className="h-11 w-full border border-field bg-surface pl-9 pr-3 text-sm placeholder:text-muted"
        />
      </div>
      {children}
      <button type="submit" className="sr-only">
        Search
      </button>
    </form>
  );
}
