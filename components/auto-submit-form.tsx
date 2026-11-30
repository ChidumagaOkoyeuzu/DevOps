// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

"use client";

// A search form that applies a filter or sort as soon as you pick one.
// Typing in the search box still waits for Enter.
export function AutoSubmitForm({
  action,
  className,
  children,
}: {
  action: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <form
      action={action}
      className={className}
      onChange={(event) => {
        const field = event.target as unknown as HTMLInputElement;
        if (field.type === "radio" || field.tagName === "SELECT") {
          event.currentTarget.requestSubmit();
        }
      }}
    >
      {children}
    </form>
  );
}
