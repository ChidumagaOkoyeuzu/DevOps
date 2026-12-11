// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import type { Metadata } from "next";
import { InfoPage } from "@/components/info-page";

export const metadata: Metadata = { title: "Terms and Conditions" };

export default function Page() {
  return (
    <InfoPage
      title="Terms and Conditions"
      intro="The rules for using Naija Kitchen."
    >
      <h2>Your recipes</h2>
      <p>
        You keep the rights to recipes and photos you share. By posting them
        publicly, you let other people view them on Naija Kitchen.
      </p>
      <h2>Being kind</h2>
      <p>
        Keep comments about the food. We may remove anything abusive or
        unrelated.
      </p>
      <p className="text-muted">
        This is a student project, so these terms are a placeholder.
      </p>
    </InfoPage>
  );
}
