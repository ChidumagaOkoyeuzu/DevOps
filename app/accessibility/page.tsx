// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import type { Metadata } from "next";
import { InfoPage } from "@/components/info-page";

export const metadata: Metadata = { title: "Accessibility" };

export default function Page() {
  return (
    <InfoPage
      title="Accessibility"
      intro="We want everyone to be able to cook with Naija Kitchen."
    >
      <p>
        Every page works with a keyboard and a screen reader, text and colours
        meet contrast guidelines in both light and dark mode, and photos have
        descriptions.
      </p>
      <p>
        Found something that doesn&apos;t work for you? Tell us in class or on
        our GitHub repo and we&apos;ll fix it.
      </p>
    </InfoPage>
  );
}
