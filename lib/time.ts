// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"} ago`;
}

// "just now", "5 minutes ago", "3 days ago", "2 weeks ago", then the date
export function timeAgo(date: Date, now: Date = new Date()): string {
  const gap = now.getTime() - date.getTime();
  if (gap < MINUTE) return "just now";
  if (gap < HOUR) return plural(Math.floor(gap / MINUTE), "minute");
  if (gap < DAY) return plural(Math.floor(gap / HOUR), "hour");
  if (gap < WEEK) return plural(Math.floor(gap / DAY), "day");
  if (gap < 5 * WEEK) return plural(Math.floor(gap / WEEK), "week");
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
