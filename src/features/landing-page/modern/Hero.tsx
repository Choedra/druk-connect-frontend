"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { BadgeCheck, Gift, MapPin, Plus, Search, Star } from "lucide-react";

import { LISTING_CATEGORIES, LISTING_STATES } from "@/src/features/listing/constants/categories";
import { useSearchListings } from "@/src/features/listing/hooks/useSearchListings";
import { ListingTile, ListingTileSkeleton } from "./ListingTile";

const QUICK = LISTING_CATEGORIES.slice(0, 4);
const PROMISES = [
  { icon: Gift, text: "Free to post" },
  { icon: BadgeCheck, text: "Vouched listers" },
  { icon: Star, text: "Real reviews" },
];
const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const reduce = useReducedMotion();
  const up = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay, ease },
  });

  return (
    <section className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(80%_60%_at_0%_0%,#ffd9b0,transparent_70%),radial-gradient(70%_55%_at_100%_35%,#ffc8d2,transparent_70%)]" />

      <div className="mx-auto grid max-w-7xl gap-12 px-4 pb-14 pt-8 sm:px-8 sm:pb-20 sm:pt-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start lg:gap-14 lg:pb-16 lg:pt-14">
        <div className="min-w-0">
          <motion.p {...up(0)} className="inline-flex items-center gap-2 rounded-full border border-accent-line bg-white/70 px-3 py-1.5 text-xs font-bold text-accent-dark sm:text-[13px]">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            For Bhutanese people living in Australia
          </motion.p>

          <motion.h1 {...up(0.08)} className="mt-5 text-[2.3rem] font-extrabold leading-[1.07] tracking-[-0.04em] text-ink text-balance sm:mt-6 sm:text-[3.2rem] lg:text-[3.35rem] xl:text-[3.6rem]">
            Buy, sell and find help from{" "}
            <span className="bg-linear-to-r from-accent-dark via-ember to-flame bg-clip-text text-transparent">your community</span>{" "}
            in Australia
          </motion.h1>

          <motion.p {...up(0.16)} className="mt-4 max-w-lg text-base leading-relaxed text-muted text-pretty sm:mt-5 sm:text-lg">
            Rooms, food, jobs and trusted services from people near you.
          </motion.p>

          <motion.form
            {...up(0.24)}
            action="/services"
            role="search"
            className="mt-6 flex flex-col gap-1.5 rounded-3xl border border-line bg-white p-2 shadow-[0_24px_60px_-28px_rgba(20,22,42,0.3)] sm:mt-7 sm:flex-row sm:items-center sm:rounded-full"
          >
            <label className="flex min-w-0 flex-1 items-center gap-3 px-3.5">
              <Search className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
              <span className="sr-only">What do you need help with?</span>
              <input
                name="q"
                type="search"
                placeholder="What do you need help with?"
                className="w-full bg-transparent py-3 text-base text-ink placeholder:text-faint focus:outline-none [&::-webkit-search-cancel-button]:hidden"
              />
            </label>
            <label className="flex items-center gap-3 border-t border-line px-3.5 sm:border-l sm:border-t-0">
              <MapPin className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
              <span className="sr-only">State</span>
              <select name="state" defaultValue="" className="w-full cursor-pointer bg-transparent py-3 text-base text-ink focus:outline-none sm:w-36">
                <option value="">All states</option>
                {LISTING_STATES.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="rounded-2xl bg-linear-to-r from-saffron to-ember px-7 py-3.5 text-base font-bold text-ink shadow-[0_10px_24px_-10px_rgba(255,122,26,0.8)] transition-transform hover:scale-[1.02] active:scale-[0.97] sm:rounded-full">
              Search
            </button>
          </motion.form>

          <motion.div {...up(0.32)} className="no-scrollbar -mx-4 mt-4 flex items-center gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <span className="hidden shrink-0 pr-1 text-sm font-semibold text-muted sm:inline lg:hidden xl:inline">Popular:</span>
            {QUICK.map((c) => (
              <Link
                key={c}
                href={`/services?category=${encodeURIComponent(c)}`}
                className="shrink-0 rounded-full border border-line bg-white px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:border-accent hover:text-accent-dark"
              >
                {c}
              </Link>
            ))}
          </motion.div>

          <motion.ul {...up(0.4)} className="mt-6 flex flex-col gap-2.5 sm:mt-8 sm:flex-row sm:gap-x-5">
            {PROMISES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2 whitespace-nowrap text-sm font-bold text-ink">
                <Icon className="h-4.5 w-4.5 text-accent" aria-hidden="true" />
                {text}
              </li>
            ))}
          </motion.ul>
        </div>

        <JustListed />
      </div>
    </section>
  );
}

/** Desktop only: the four newest real listings in a staggered two-column grid. */
function JustListed() {
  const reduce = useReducedMotion();
  const { data, isLoading, isError } = useSearchListings({ page: 1, size: 4 });
  if (isError) return null;

  const listings = (data?.listings ?? []).slice(0, 4);
  // Slots 0..3: real listings first, then one "your service" invite if there's room.
  const slots: { key: string; node: ReactNode }[] = isLoading
    ? Array.from({ length: 4 }, (_, i) => ({ key: `skeleton-${i}`, node: <ListingTileSkeleton compact /> }))
    : [
        ...listings.map((l) => ({ key: l.id, node: <ListingTile listing={l} compact /> })),
        ...(listings.length < 4 ? [{ key: "invite", node: <InviteTile /> }] : []),
      ];
  const columns = [slots.filter((_, i) => i % 2 === 0), slots.filter((_, i) => i % 2 === 1)];

  return (
    <div className="relative hidden lg:block">
      <div className="mb-3 flex items-center justify-between lg:mt-2">
        <p className="flex items-center gap-2 text-sm font-bold text-ink">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-pine opacity-60 motion-reduce:animate-none" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-pine" />
          </span>
          Just listed
        </p>
        <Link href="/services" className="text-sm font-bold text-accent-dark hover:underline hover:underline-offset-4">
          View all
        </Link>
      </div>
      <div className="grid grid-cols-2 items-start gap-3">
        {columns.map((col, c) => (
          <div key={c} className={`flex flex-col gap-3 ${c === 1 ? "pt-8" : ""}`}>
            {col.map(({ key, node }, r) => (
              <motion.div
                key={key}
                initial={reduce ? false : { opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.25 + (r * 2 + c) * 0.1, ease }}
              >
                {node}
              </motion.div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function InviteTile() {
  return (
    <Link
      href="/auth/signup?role=LISTER"
      className="flex min-h-48 flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-accent-line bg-white/60 p-5 text-center backdrop-blur transition-colors hover:border-accent hover:bg-white"
    >
      <span className="grid h-10 w-10 place-items-center rounded-full bg-linear-to-br from-saffron to-flame text-ink">
        <Plus className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="text-sm font-bold text-ink">Your service could be here</span>
      <span className="text-xs text-muted">List it for free</span>
    </Link>
  );
}
