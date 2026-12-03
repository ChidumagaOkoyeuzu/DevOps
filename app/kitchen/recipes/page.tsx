// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import { redirect } from "next/navigation";

// The footer's "Your recipes" link: the My recipes part of My kitchen
export default function YourRecipesPage() {
  redirect("/kitchen#my-recipes");
}
