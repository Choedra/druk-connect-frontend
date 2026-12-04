"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Plus, RotateCw } from "lucide-react";

import { LISTING_STATES, stateName, type ListingState } from "@/src/features/listing/constants/categories";
import { useSearchListings } from "@/src/features/listing/hooks/useSearchListings";
import { ListingTile, ListingTileSkeleton } from "./ListingTile";
import { Reveal } from "./Reveal";

type StateFilter = ListingState | "";
const PAGE_SIZE = 8;
/** Phones and tablets show a shorter preview; "Browse all services" leads to the rest. */
const MOBILE_COUNT = 4;

export function NearYou() {
  const [state, setState] = useState<StateFilter>("");
  const reduce = useReducedMotion();
  const place = state ? stateName(state) : "";
  const { data, isLoading, isError, refetch, isFetching } = useSearchListings({ state: state || undefined, page: 1, size: PAGE_SIZE });
  const listings = data?.listings ?? [];
  const href = state ? `/services?state=${state}` : "/services";

  return (
    <section id="listings" className="scroll-mt-20 bg-mist py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <Reveal className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-accent-dark">Near you</p>
            <h2 className="mt-1 text-[1.75rem] font-extrabold tracking-[-0.035em] text-ink sm:text-4xl">Services in your state</h2>
          </div>
          <Link href={href} className="hidden items-center gap-1 text-sm font-bold text-ink hover:text-accent-dark sm:inline-flex">
            See all <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Reveal>

        <div role="group" aria-label="Filter by state" className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:mt-8 sm:flex-wrap sm:px-0">
          {(["", ...LISTING_STATES.map((s) => s.code)] as StateFilter[]).map((code) => {
            const active = state === code;
            return (
              <button
                key={code || "all"}
                type="button"
                onClick={() => setState(code)}
                aria-pressed={active}
                title={code ? stateName(code) : undefined}
                className={`relative shrink-0 rounded-full px-4 py-2 text-sm font-bold transition-colors ${active ? "text-ink" : "border border-line bg-white text-muted hover:text-ink"}`}
              >
                {active && <motion.span layoutId="near-pill" className="absolute inset-0 rounded-full bg-linear-to-r from-saffron to-ember" transition={{ type: "spring", stiffness: 450, damping: 34 }} />}
                <span className="relative">{code || "All states"}</span>
              </button>
            );
          })}
        </div>

        {isError ? (
          <div className="mt-6 rounded-3xl border border-line bg-white px-6 py-12 text-center">
            <p className="font-bold text-ink">Listings couldn&apos;t be loaded.</p>
            <p className="mt-1 text-sm text-muted">Check your connection and try again.</p>
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm font-bold text-ink disabled:opacity-60"
            >
              <RotateCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} aria-hidden="true" />
              Try again
            </button>
          </div>
        ) : (
          <ul
            key={state}
            aria-live="polite"
            aria-busy={isLoading || isFetching}
            className={`mt-6 grid grid-cols-2 gap-3 transition-opacity sm:mt-8 sm:gap-5 lg:grid-cols-4 ${isFetching && !isLoading ? "opacity-60" : ""}`}
          >
            {isLoading &&
              Array.from({ length: 4 }).map((_, i) => (
                <li key={i}>
                  <ListingTileSkeleton />
                </li>
              ))}
            {!isLoading &&
              listings.map((l, i) => (
                <motion.li
                  key={l.id}
                  className={i >= MOBILE_COUNT ? "hidden lg:block" : undefined}
                  initial={reduce ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                >
                  <ListingTile listing={l} />
                </motion.li>
              ))}
            {!isLoading && listings.length === 0 && (
              <li className="col-span-2 lg:col-span-4">
                <Link
                  href="/auth/signup?role=LISTER"
                  className="flex min-h-52 flex-col items-center justify-center gap-2.5 rounded-3xl border-2 border-dashed border-line bg-white/60 p-5 text-center transition-colors hover:border-accent"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-linear-to-br from-saffron to-flame text-ink">
                    <Plus className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="text-sm font-bold text-ink sm:text-base">No services {place ? `in ${place}` : "listed"} yet</span>
                  <span className="text-xs text-muted sm:text-sm">Be the first. List yours for free</span>
                </Link>
              </li>
            )}
          </ul>
        )}

        {!isError && !isLoading && listings.length > 0 && (
          <Reveal className="mt-5 sm:mt-6">
            <Link
              href="/auth/signup?role=LISTER"
              className="group flex items-center gap-3 rounded-3xl border border-line bg-white p-3 pr-4 transition-colors hover:border-accent-line sm:gap-4 sm:p-4 sm:pr-5"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-saffron to-flame text-ink">
                <Plus className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-ink sm:text-base">Have a service to offer{place ? ` in ${place}` : ""}?</span>
                <span className="block text-xs text-muted sm:text-sm">List it for free and reach the community.</span>
              </span>
              <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-linear-to-r from-saffron to-ember px-5 py-2.5 text-sm font-bold text-ink transition-transform group-hover:scale-[1.03] sm:inline-flex">
                List it free <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
              <ArrowRight className="h-5 w-5 shrink-0 text-ink sm:hidden" aria-hidden="true" />
            </Link>
          </Reveal>
        )}

        <Link href={href} className="mt-6 flex w-full items-center justify-center gap-1.5 rounded-full border border-line bg-white py-3.5 text-sm font-bold text-ink sm:hidden">
          {state ? `All services in ${place}` : "Browse all services"}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
