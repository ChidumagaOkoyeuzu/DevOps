// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import type { Metadata } from "next";
import { InfoPage } from "@/components/info-page";

export const metadata: Metadata = { title: "Sustainability" };

export default function Page() {
  return (
    <InfoPage title="Sustainability" intro="Good food that goes further.">
      <p>
        Many of our recipes cook in one pot and use the whole ingredient. Look
        for tips in the comments on using leftovers, and filter by cook time to
        save energy on busy days.
      </p>
    </InfoPage>
  );
}
