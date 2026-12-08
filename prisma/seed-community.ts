// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

// Starter community activity, so ratings, likes and comments aren't empty.
// Only Amara gets a password (the demo login in seed.ts); the others can't log in.

export const SEED_MEMBERS = [
  {
    id: "seed-amara",
    firstName: "Amara",
    lastName: "Okafor",
    username: "amaraokafor",
    email: "amara@naijakitchen.example",
    bio: "Lagos-born, London-based. Sunday jollof is non-negotiable.",
  },
  {
    id: "seed-chidi",
    firstName: "Chidi",
    lastName: "Eze",
    username: "chidieze",
    email: "chidi@naijakitchen.example",
    bio: "Soups from my grandmother's kitchen in Enugu.",
  },
  {
    id: "seed-funke",
    firstName: "Funke",
    lastName: "Adeyemi",
    username: "funkeadeyemi",
    email: "funke@naijakitchen.example",
    bio: "Small chops and party trays for every occasion.",
  },
  {
    id: "seed-tunde",
    firstName: "Tunde",
    lastName: "Bello",
    username: "tundebello",
    email: "tunde@naijakitchen.example",
    bio: "Suya spot regular. Learning to make it at home.",
  },
];

// Dietary tags per recipe title
export const SEED_DIETARY: Record<string, string[]> = {
  "Party jollof rice": ["dairy-free", "nut-free"],
  "Efo Riro": ["gluten-free", "high-protein"],
  Abacha: ["gluten-free", "dairy-free"],
  "Asaro (Yam Porridge)": ["gluten-free", "dairy-free", "nut-free"],
  Suya: ["gluten-free", "dairy-free", "high-protein"],
  "Chin Chin": ["vegetarian", "nut-free"],
  "Peppered Turkey": ["gluten-free", "dairy-free", "high-protein"],
  "Moi Moi": ["gluten-free", "dairy-free", "high-protein"],
  "Puff Puff": ["vegetarian", "dairy-free", "nut-free"],
  "Egusi Soup": ["gluten-free", "high-protein"],
};

// Stars from each member, in SEED_MEMBERS order
export const SEED_RATINGS: Record<string, number[]> = {
  "Party jollof rice": [5, 5, 4, 5],
  "Efo Riro": [4, 5, 4, 4],
  Abacha: [4, 4, 5, 3],
  "Asaro (Yam Porridge)": [4, 3, 4, 4],
  Suya: [5, 4, 5, 5],
  "Chin Chin": [4, 4, 5, 4],
  "Peppered Turkey": [5, 4, 4, 5],
  "Moi Moi": [4, 5, 4, 4],
  "Puff Puff": [5, 4, 5, 4],
  "Egusi Soup": [5, 5, 4, 4],
};

// Who liked and saved what, by member index
export const SEED_LIKES: Record<string, number[]> = {
  "Party jollof rice": [0, 1, 2, 3],
  Suya: [0, 2, 3],
  "Puff Puff": [1, 2],
  "Egusi Soup": [0, 1, 3],
  "Moi Moi": [2],
  "Peppered Turkey": [0, 3],
};

export const SEED_COMMENTS: {
  recipe: string;
  member: number;
  body: string;
  daysAgo: number;
}[] = [
  {
    recipe: "Party jollof rice",
    member: 1,
    body: "Frying the pepper base until the oil rises really is the secret. Added a bit of crayfish too.",
    daysAgo: 3,
  },
  {
    recipe: "Party jollof rice",
    member: 0,
    body: "Made a double batch for the week. Even better on day two, like the recipe says.",
    daysAgo: 1,
  },
  {
    recipe: "Party jollof rice",
    member: 2,
    body: "Can I use basmati instead of parboiled rice? How long would you cook it?",
    daysAgo: 0,
  },
  {
    recipe: "Egusi Soup",
    member: 3,
    body: "Lumpy egusi all the way. Served it with pounded yam and it was gone in minutes.",
    daysAgo: 5,
  },
  {
    recipe: "Suya",
    member: 0,
    body: "The yaji mix is spot on. I added a little ginger powder.",
    daysAgo: 2,
  },
  {
    recipe: "Puff Puff",
    member: 1,
    body: "Let the batter rise for the full hour. It makes all the difference.",
    daysAgo: 4,
  },
];
