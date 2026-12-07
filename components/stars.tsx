// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

// Read-only stars, e.g. ★★★★☆ for 4.2. Screen readers hear "Rated 4.2 out of 5".

const STAR =
  "M12 2.8l2.8 5.8 6.4.9-4.6 4.5 1.1 6.3L12 17.3l-5.7 3 1.1-6.3-4.6-4.5 6.4-.9z";

export function Stars({
  value,
  size = 18,
}: {
  value: number | null;
  size?: number;
}) {
  const rounded = Math.round((value ?? 0) * 2) / 2; // to the nearest half
  return (
    <span
      role="img"
      aria-label={value === null ? "Not rated yet" : `Rated ${value} out of 5`}
      className="inline-flex text-premium"
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const fill = rounded >= star ? 1 : rounded >= star - 0.5 ? 0.5 : 0;
        const id = `half-${star}-${size}`;
        return (
          <svg
            key={star}
            width={size}
            height={size}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            {fill === 0.5 && (
              <defs>
                <linearGradient id={id}>
                  <stop offset="50%" stopColor="currentColor" />
                  <stop offset="50%" stopColor="transparent" />
                </linearGradient>
              </defs>
            )}
            <path
              d={STAR}
              fill={fill === 1 ? "currentColor" : fill ? `url(#${id})` : "none"}
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        );
      })}
    </span>
  );
}

export const STAR_PATH = STAR;
