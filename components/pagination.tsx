// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import Link from "next/link";

const BOX =
  "inline-flex h-9 min-w-9 items-center justify-center border border-field px-3 text-sm font-semibold";

// Previous 1 2 3 Next. hrefFor(n) gives the address of page n.
export function Pagination({
  page,
  pageCount,
  hrefFor,
}: {
  page: number;
  pageCount: number;
  hrefFor: (page: number) => string;
}) {
  if (pageCount <= 1) return null;
  const pages = Array.from({ length: pageCount }, (_, index) => index + 1);
  return (
    <nav aria-label="Pages" className="mt-10 flex flex-wrap gap-2">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className={BOX}>
          Previous
        </Link>
      ) : (
        <span aria-disabled="true" className={`${BOX} text-muted`}>
          Previous
        </span>
      )}
      {pages.map((number) => (
        <Link
          key={number}
          href={hrefFor(number)}
          aria-current={number === page ? "page" : undefined}
          className={`${BOX} ${number === page ? "border-primary bg-primary text-on-primary" : ""}`}
        >
          {number}
        </Link>
      ))}
      {page < pageCount ? (
        <Link href={hrefFor(page + 1)} className={BOX}>
          Next
        </Link>
      ) : (
        <span aria-disabled="true" className={`${BOX} text-muted`}>
          Next
        </span>
      )}
    </nav>
  );
}
