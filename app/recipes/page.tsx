// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { RecipeGridSkeleton } from "@/components/recipe-card";
import { SearchBox } from "@/components/search-box";
import { COOK_TIMES } from "@/lib/recipes/browse";
import { DIETARY_TAGS } from "@/lib/recipes/dietary";
import { getTribeCollections } from "@/lib/kitchen";

// One dropdown in the menu under the big logo
function MenuDropdown({
  label,
  links,
}: {
  label: string;
  links: { href: string; label: string }[];
}) {
  return (
    <details className="relative">
      <summary className="flex cursor-pointer list-none items-center gap-1 hover:underline">
        {label}
        <span aria-hidden="true" className="text-brand">
          ▾
        </span>
      </summary>
      <ul className="absolute left-0 z-10 mt-2 w-48 border border-line bg-surface p-2 text-left shadow-lg">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="block px-3 py-2 hover:bg-line">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}

const TRIBE_LINKS = [
  { href: "/tribes/yoruba", label: "Yoruba" },
  { href: "/tribes/igbo", label: "Igbo" },
  { href: "/tribes/hausa", label: "Hausa" },
  { href: "/tribes/efik-ibibio", label: "Efik & Ibibio" },
];

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10">
      {/* Big logo, menu and search, as in the Figma home page */}
      <div className="flex flex-col items-center gap-6 text-center">
        <p className="font-heading text-5xl text-ink-strong sm:text-6xl">
          <span className="font-bold text-brand">naija</span>KITCHEN
        </p>
        <nav aria-label="Recipe menu" className="text-sm">
          <ul className="flex flex-wrap justify-center gap-6">
            <li>
              <MenuDropdown label="Tribe" links={TRIBE_LINKS} />
            </li>
            <li>
              <MenuDropdown
                label="Dietary"
                links={DIETARY_TAGS.map((tag) => ({
                  href: `/recipes?dietary=${tag.slug}`,
                  label: tag.label,
                }))}
              />
            </li>
            <li>
              <MenuDropdown
                label="Cook time"
                links={COOK_TIMES.map((time) => ({
                  href: `/recipes?time=${time.value}`,
                  label: time.label,
                }))}
              />
            </li>
          </ul>
        </nav>
        <div className="w-full max-w-md">
          <SearchBox showLabel />
        </div>
      </div>

      {/* Recipe inspiration banner */}
      <section className="relative mt-10 overflow-hidden">
        <div className="relative aspect-[16/9] w-full bg-line sm:aspect-[2/1]">
          <Image
            src="/images/jollof-banner.jpg"
            alt="A pan of jollof rice with goat meat"
            fill
            priority
            sizes="(min-width: 1024px) 1024px, 100vw"
            className="object-cover"
          />
        </div>
        <div className="bg-footer p-6 text-white sm:absolute sm:bottom-6 sm:left-6 sm:max-w-md sm:bg-black/80">
          <h1 className="text-2xl">Recipe inspiration</h1>
          <p className="mt-2 text-sm text-white/90">
            From classics to modern twists and spins on these classics, whether
            it&apos;s your first time in the kitchen or you&apos;re an OG,
            we&apos;ve got just the recipe for you.
          </p>
        </div>
      </section>

      {/* Collections: three small tiles, then two big ones (Figma mosaic) */}
      <section aria-labelledby="collections-heading" className="mt-12">
        <h2 id="collections-heading" className="text-2xl text-ink-strong">
          Most popular recipe collections this week
        </h2>
        <Suspense fallback={<RecipeGridSkeleton count={3} />}>
          <Collections />
        </Suspense>
      </section>
    </main>
  );
}

type CollectionCard = {
  href: string;
  title: string;
  photoUrl: string | null;
  badge?: string;
  dark?: boolean;
};

// One collection tile. Big tiles sit two to a row, like the Figma home page.
function Collection({ card, big }: { card: CollectionCard; big: boolean }) {
  return (
    <Link
      href={card.href}
      className={`group flex h-full flex-col overflow-hidden border border-line ${card.dark ? "bg-footer text-white" : "bg-surface text-ink-strong"}`}
    >
      <div
        className={`relative bg-line ${big ? "aspect-[16/10]" : "aspect-[4/3]"}`}
      >
        {card.photoUrl && (
          <Image
            src={card.photoUrl}
            alt=""
            fill
            sizes={
              big
                ? "(min-width: 1024px) 50vw, 100vw"
                : "(min-width: 1024px) 33vw, 50vw"
            }
            className="object-cover"
          />
        )}
        {card.badge && (
          <span className="absolute right-3 top-3 bg-premium px-3 py-1 text-xs font-bold text-black">
            {card.badge}
          </span>
        )}
      </div>
      <p
        className={`font-heading font-semibold group-hover:underline ${big ? "p-5 text-lg" : "p-4"}`}
      >
        {card.title}
      </p>
    </Link>
  );
}

async function Collections() {
  await connection(); // read the database on each visit, not at build time
  // Party jollof rice's photo is the banner's, so the Yoruba tile picks another dish
  const tribes = await getTribeCollections([
    "/images/recipes/party-jollof-rice.jpg",
  ]);
  const cards: CollectionCard[] = [
    {
      href: "/recipes?sort=newest",
      title: "Just landed: the newest recipes from our cooks",
      photoUrl: "/images/premium-dishes.jpg",
      badge: "New",
      dark: true,
    },
    ...tribes.map((tribe) => ({
      href: `/tribes/${tribe.slug}`,
      title: `${tribe.name} recipes`,
      photoUrl: tribe.photoUrl,
    })),
  ];
  // Three small tiles, then the last two as big tiles: the Figma mosaic
  const bigFrom = Math.max(0, cards.length - 2);
  return (
    <ul className="mt-6 grid grid-cols-2 gap-6 lg:grid-cols-6">
      {cards.map((card, index) => {
        const big = index >= bigFrom;
        return (
          <li
            key={card.href}
            className={
              big
                ? "col-span-2 lg:col-span-3"
                : "col-span-2 sm:col-span-1 lg:col-span-2"
            }
          >
            <Collection card={card} big={big} />
          </li>
        );
      })}
    </ul>
  );
}
