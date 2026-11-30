"use client";

import Link from "next/link";
import { useState } from "react";
import { Plus, RotateCw } from "lucide-react";

import { LISTING_STATES, stateName, type ListingState } from "@/src/features/listing/constants/categories";
import { useSearchListings } from "@/src/features/listing/hooks/useSearchListings";
import { ServiceRow } from "@/src/features/services/ui/ServiceRow";
import { ListingCard, ListingCardSkeleton } from "./ListingCard";

type StateFilter = ListingState | "";

const PAGE_SIZE = 8;
/** Phones show a short list of rows; "Browse all" has the rest. */
const PHONE_COUNT = 4;

export function RecentListings() {
  const [state, setState] = useState<StateFilter>("");
  const place = state ? stateName(state) : "";

  const { data, isLoading, isError, refetch, isFetching } = useSearchListings({
    state: state || undefined,
    page: 1,
    size: PAGE_SIZE,
  });

  const listings = data?.listings ?? [];
  const postPrompt =
    listings.length === 0
      ? `No services ${place ? `in ${place}` : "listed"} yet`
      : `Offer a service${place ? ` in ${place}` : ""}`;
  const servicesHref = state ? `/services?state=${state}` : "/services";

  return (
    <section id="listings" className="scroll-mt-20 py-8 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:gap-4 sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">Services near you</h2>
            <p className="mt-1 text-sm text-muted sm:mt-3 sm:text-lg">Pick your state to see what the community offers nearby.</p>
          </div>
          <Link href={servicesHref} className="text-sm font-semibold text-sky sm:text-base hover:underline hover:underline-offset-4">
            {state ? `All services in ${place}` : "Browse all services"}
          </Link>
        </div>

        <div
          role="group"
          aria-label="Filter by state"
          className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:mt-8 sm:flex-wrap sm:px-0"
        >
          {(["", ...LISTING_STATES.map((s) => s.code)] as StateFilter[]).map((code) => (
            <button
              key={code || "all"}
              type="button"
              onClick={() => setState(code)}
              aria-pressed={state === code}
              title={code ? stateName(code) : undefined}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                state === code ? "bg-ink text-white" : "border border-line text-muted hover:border-ink/30 hover:text-ink"
              }`}
            >
              {code || "All states"}
            </button>
          ))}
        </div>

        {isError ? (
          <div className="mt-4 rounded-2xl border border-line bg-canvas px-6 py-8 text-center sm:mt-8 sm:py-12">
            <p className="font-semibold text-ink">Listings couldn&apos;t be loaded.</p>
            <p className="mt-1 text-muted">Check your connection and try again.</p>
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-2.5 font-semibold text-ink hover:border-ink/30 disabled:opacity-60"
            >
              <RotateCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} aria-hidden="true" />
              Try again
            </button>
          </div>
        ) : (
          <>
          {/* Phones: compact rows. */}
          <ul
            aria-busy={isLoading || isFetching}
            className={`mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white sm:hidden ${
              isFetching && !isLoading ? "opacity-60" : ""
            }`}
          >
            {isLoading &&
              Array.from({ length: 3 }).map((_, i) => (
                <li key={i} className="flex animate-pulse gap-3 p-4" aria-hidden="true">
                  <div className="h-16 w-16 shrink-0 rounded-xl bg-canvas" />
                  <div className="flex-1 space-y-2 pt-1">
                    <div className="h-4 w-2/3 rounded bg-line/60" />
                    <div className="h-3 w-1/2 rounded bg-line/60" />
                  </div>
                </li>
              ))}

            {!isLoading &&
              listings.slice(0, PHONE_COUNT).map((listing) => (
                <li key={listing.id}>
                  <ServiceRow listing={listing} hrefBase="/services" />
                </li>
              ))}

            {!isLoading && listings.length < PHONE_COUNT && (
              <li>
                <Link href="/auth/signup?role=LISTER" className="flex items-center gap-3 p-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sky text-white">
                    <Plus className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-ink">{postPrompt}</span>
                    <span className="block text-xs text-muted">List yours for free</span>
                  </span>
                </Link>
              </li>
            )}
          </ul>

          <ul
            key={state}
            aria-live="polite"
            aria-busy={isLoading || isFetching}
            className={`mt-8 hidden gap-4 transition-opacity sm:grid sm:grid-cols-2 lg:grid-cols-4 lg:gap-5 ${
              isFetching && !isLoading ? "opacity-60" : ""
            }`}
          >
            {isLoading &&
              Array.from({ length: 4 }).map((_, i) => (
                <li key={i}>
                  <ListingCardSkeleton />
                </li>
              ))}

            {!isLoading &&
              listings.map((listing, i) => (
                <li key={listing.id} className="animate-settle" style={{ animationDelay: `${i * 50}ms` }}>
                  <ListingCard listing={listing} />
                </li>
              ))}

            {/* Fills the row (or replaces it when empty) with a prompt to post. */}
            {!isLoading && listings.length < PAGE_SIZE && (
              <li className={listings.length === 0 ? "sm:col-span-2 lg:col-span-4" : ""}>
                <Link
                  href="/auth/signup?role=LISTER"
                  className="flex h-full min-h-64 flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-line p-6 text-center transition-colors hover:border-sky hover:bg-sky-soft/40"
                >
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-sky text-white">
                    <Plus className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <span className="font-semibold text-ink">{postPrompt}</span>
                  <span className="text-sm text-muted">List yours for free and reach people near you</span>
                </Link>
              </li>
            )}
          </ul>
          </>
        )}
      </div>
    </section>
  );
}
