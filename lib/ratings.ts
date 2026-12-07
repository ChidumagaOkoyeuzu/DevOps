// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

// A rating is a whole number of stars from 1 to 5
export function isValidStars(value: unknown): value is number {
  return Number.isInteger(value) && Number(value) >= 1 && Number(value) <= 5;
}

// The average to one decimal place, or null when nobody has rated yet
export function averageStars(stars: number[]): number | null {
  if (stars.length === 0) return null;
  const total = stars.reduce((sum, value) => sum + value, 0);
  return Math.round((total / stars.length) * 10) / 10;
}

// "1 rating", "42 ratings"
export function ratingsLabel(count: number): string {
  return `${count} ${count === 1 ? "rating" : "ratings"}`;
}
