// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import { redirect } from "next/navigation";

// The footer's "Saved recipes" link: the Favourites part of My kitchen
export default function SavedPage() {
  redirect("/kitchen#favourites");
}
