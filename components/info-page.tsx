// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import { Breadcrumbs } from "@/components/breadcrumbs";

// A simple text page (About, Terms, Privacy...)
export function InfoPage({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children?: React.ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: title }]} />
      <h1 className="mt-6 text-4xl text-ink-strong">{title}</h1>
      <p className="mt-4 text-lg text-muted">{intro}</p>
      <div className="mt-8 flex flex-col gap-4 text-sm leading-7 [&_h2]:mt-6 [&_h2]:text-2xl [&_h2]:text-ink-strong">
        {children}
      </div>
    </main>
  );
}
