// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import type { Metadata } from "next";
import { InfoPage } from "@/components/info-page";

export const metadata: Metadata = { title: "Privacy" };

export default function Page() {
  return (
    <InfoPage title="Privacy" intro="What we keep about you, and why.">
      <p>
        We store your name, username, email, a hashed password and anything you
        add to your profile. We use it to run your account and show your name on
        your recipes and comments.
      </p>
      <p>
        We only email you about new recipes if you ticked the box when you
        signed up. You can delete your recipes and comments at any time.
      </p>
      <p className="text-muted">
        This is a student project, so this policy is a placeholder.
      </p>
    </InfoPage>
  );
}
