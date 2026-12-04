"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown, ChevronLeft, ChevronRight, MapPin, RotateCw, SearchX } from "lucide-react";

import { ListServiceStrip } from "@/src/features/landing-page/modern/ListServiceStrip";
import { ListingTile, ListingTileSkeleton } from "@/src/features/landing-page/modern/ListingTile";
import { SearchBar } from "@/src/features/landing-page/modern/SearchBar";
import { LISTING_CATEGORIES, LISTING_STATES, stateName } from "@/src/features/listing/constants/categories";
import { useSearchListings } from "@/src/features/listing/hooks/useSearchListings";
import { buildHref, headingFor, readFilters, type Filters } from "./ServicesPage";

const PAGE_SIZE = 12;
const ease = [0.22, 1, 0.36, 1] as const;

type HrefFor = (changes: Parameters<typeof buildHref>[2]) => string;

/**
 * Browse services in the landing page style. Used by the public /services
 * page and, with variant "dashboard", by Browse Services in the buyer
 * dashboard (inside the dashboard frame, links kept under basePath).
 */
export default function PublicServicesPage({
  basePath = "/services",
  variant = "public",
}: {
  basePath?: string;
  variant?: "public" | "dashboard";
}) {
  const filters = readFilters(useSearchParams());
  const reduce = useReducedMotion();
  const inDashboard = variant === "dashboard";
  const hasFilters = Boolean(filters.q || filters.state || filters.category);
  const hrefFor: HrefFor = (changes) => buildHref(basePath, filters, changes);
  const place = filters.state ? stateName(filters.state) : "";

  const { data, isLoading, isError, isFetching, refetch } = useSearchListings({
    q: filters.q,
    state: filters.state,
    category: filters.category,
    page: filters.page,
    size: PAGE_SIZE,
  });
  const listings = data?.listings ?? [];
  const total = data?.totalElements ?? 0;

  // The dashboard frame already has its own <main>, padding and glow.
  const Root = inDashboard ? "div" : "main";

  return (
    <Root {...(inDashboard ? {} : { id: "main" })} className="min-h-[70vh]">
      <section className={inDashboard ? "" : "relative isolate overflow-hidden"}>
        {!inDashboard && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_0%_0%,#ffd9b0,transparent_70%),radial-gradient(50%_70%_at_100%_10%,#ffc8d2,transparent_70%)]"
          />
        )}
        <div className={inDashboard ? "pb-6 sm:pb-8" : "mx-auto max-w-7xl px-4 pb-8 pt-8 sm:px-8 sm:pb-10 sm:pt-12"}>
          <motion.div initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }}>
            <p className="text-sm font-bold text-accent-dark">Browse services</p>
            <h1 className="mt-1 text-[1.9rem] font-extrabold leading-[1.08] tracking-[-0.035em] text-balance sm:text-[2.6rem]">{headingFor(filters)}</h1>
            <p className="mt-2 text-base text-muted sm:text-lg">Rooms, food, jobs and trusted help from the Bhutanese community.</p>
          </motion.div>
          {/* key resets the uncontrolled inputs when the URL changes */}
          <SearchBar
            key={`${filters.q}-${filters.state}-${filters.category}`}
            action={basePath}
            defaultQuery={filters.q}
            defaultState={filters.state}
            category={filters.category}
            className="mt-6 max-w-3xl"
          />
        </div>
      </section>

      <FilterRow filters={filters} hrefFor={hrefFor} inDashboard={inDashboard} />

      <div className={inDashboard ? "pt-6 sm:pt-8" : "mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-8 sm:pt-8"}>
        <div className="flex min-h-6 items-center justify-between gap-4">
          <p className="text-sm text-muted sm:text-base" aria-live="polite">
            {!isLoading && !isError && (
              <>
                <span className="font-bold text-ink">{total}</span> {total === 1 ? "service" : "services"}
                {place && ` in ${place}`}
              </>
            )}
          </p>
          {hasFilters && (
            <Link href={basePath} scroll={false} className="text-sm font-bold text-accent-dark hover:underline hover:underline-offset-4">
              Clear filters
            </Link>
          )}
        </div>

        {isError ? (
          <ErrorState onRetry={() => refetch()} retrying={isFetching} />
        ) : isLoading ? (
          <ul aria-busy="true" className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <li key={i}>
                <ListingTileSkeleton />
              </li>
            ))}
          </ul>
        ) : listings.length === 0 ? (
          <EmptyState filters={filters} hrefFor={hrefFor} basePath={basePath} inDashboard={inDashboard} />
        ) : (
          <>
            <ul
              aria-busy={isFetching}
              className={`mt-5 grid grid-cols-2 gap-3 transition-opacity sm:gap-5 lg:grid-cols-3 xl:grid-cols-4 ${isFetching ? "opacity-60" : ""}`}
            >
              {listings.map((l, i) => (
                <motion.li
                  key={l.id}
                  initial={reduce ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: Math.min(i, 8) * 0.04, ease }}
                >
                  <ListingTile listing={l} hrefBase={basePath} />
                </motion.li>
              ))}
            </ul>

            {data && data.totalPages > 1 && (
              <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-2 sm:gap-3">
                <PageLink href={hrefFor({ page: filters.page - 1 })} disabled={!data.hasPrevious} label="Previous page">
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Previous</span>
                </PageLink>
                <span className="rounded-full bg-white px-4 py-2 text-sm text-muted">
                  Page <span className="font-bold text-ink">{data.currentPage}</span> of <span className="font-bold text-ink">{data.totalPages}</span>
                </span>
                <PageLink href={hrefFor({ page: filters.page + 1 })} disabled={!data.hasNext} label="Next page">
                  <span className="hidden sm:inline">Next</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </PageLink>
              </nav>
            )}

            {/* Buyers can't list services, so the dashboard skips this prompt. */}
            {!inDashboard && (
              <div className="mt-10">
                <ListServiceStrip place={place} />
              </div>
            )}
          </>
        )}
      </div>
    </Root>
  );
}

/** Sticky row: category pills (scroll sideways on phones) and a state picker. */
function FilterRow({ filters, hrefFor, inDashboard }: { filters: Filters; hrefFor: HrefFor; inDashboard: boolean }) {
  const router = useRouter();
  const listRef = useRef<HTMLUListElement>(null);
  // Fade the right edge only while more chips are hidden past it.
  const [moreRight, setMoreRight] = useState(false);
  const updateFade = useCallback(() => {
    const el = listRef.current;
    if (el) setMoreRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);
  useEffect(() => {
    document.fonts.ready.then(updateFade);
    window.addEventListener("resize", updateFade);
    return () => window.removeEventListener("resize", updateFade);
  }, [updateFade]);

  const chips = [{ value: "", label: "All" }, ...LISTING_CATEGORIES.map((c) => ({ value: c, label: c }))];

  return (
    <div
      className={`sticky z-20 border-y border-line/70 bg-cream/85 backdrop-blur-xl ${
        // In the dashboard: sit under its top bar and reach the edges of the padded content.
        inDashboard ? "top-14 -mx-4 sm:-mx-8 lg:top-16 lg:-mx-10" : "top-16"
      }`}
    >
      <div
        className={`mx-auto flex items-center gap-2 py-3 pl-4 sm:gap-4 sm:px-8 ${inDashboard ? "max-w-none lg:px-10" : "max-w-7xl"}`}
      >
        <label
          className={`relative flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-2 text-sm font-bold transition-colors lg:order-last ${
            filters.state ? "border-accent-line bg-accent-tint text-accent-dark" : "border-line bg-white text-ink hover:border-ink/25"
          }`}
        >
          <MapPin className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only">State</span>
          <select
            value={filters.state ?? ""}
            onChange={(e) => router.push(hrefFor({ state: e.target.value || null }), { scroll: false })}
            className="cursor-pointer appearance-none bg-transparent pr-5 focus:outline-none"
          >
            <option value="">All states</option>
            {LISTING_STATES.map((s) => (
              <option key={s.code} value={s.code}>
                {s.code}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 h-4 w-4 opacity-60" aria-hidden="true" />
        </label>

        <nav
          aria-label="Categories"
          className={`min-w-0 flex-1 ${moreRight ? "mask-[linear-gradient(to_right,black_calc(100%-2.5rem),transparent)]" : ""}`}
        >
          <ul ref={listRef} onScroll={updateFade} className="no-scrollbar flex gap-2 overflow-x-auto pr-4 sm:pr-0">
            {chips.map(({ value, label }) => {
              const active = value === (filters.category ?? "");
              return (
                <li key={label} className="shrink-0">
                  <Link
                    href={hrefFor({ category: value || null })}
                    scroll={false}
                    aria-current={active ? "page" : undefined}
                    className={`relative inline-flex items-center rounded-full px-3.5 py-2 text-sm font-bold transition-colors ${
                      active ? "text-ink" : "border border-line bg-white text-muted hover:text-ink"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="browse-category"
                        className="absolute inset-0 rounded-full bg-linear-to-r from-saffron to-ember"
                        transition={{ type: "spring", stiffness: 450, damping: 34 }}
                      />
                    )}
                    <span className="relative">{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}

function PageLink({ href, disabled, label, children }: { href: string; disabled: boolean; label: string; children: React.ReactNode }) {
  const base = "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-bold sm:px-4";
  if (disabled) {
    return (
      <span aria-disabled="true" aria-label={label} className={`${base} cursor-not-allowed border-line text-faint`}>
        {children}
      </span>
    );
  }
  return (
    <Link href={href} aria-label={label} className={`${base} border-line bg-white text-ink hover:border-accent`}>
      {children}
    </Link>
  );
}

function ErrorState({ onRetry, retrying }: { onRetry: () => void; retrying: boolean }) {
  return (
    <div className="mt-5 rounded-3xl border border-line bg-white px-6 py-14 text-center">
      <p className="text-lg font-bold">Services couldn&apos;t be loaded.</p>
      <p className="mt-1 text-muted">Check your connection and try again.</p>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className="mt-6 inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm font-bold hover:border-accent disabled:opacity-60"
      >
        <RotateCw className={`h-4 w-4 ${retrying ? "animate-spin" : ""}`} aria-hidden="true" />
        Try again
      </button>
    </div>
  );
}

function EmptyState({
  filters,
  hrefFor,
  basePath,
  inDashboard,
}: {
  filters: Filters;
  hrefFor: HrefFor;
  basePath: string;
  inDashboard: boolean;
}) {
  const where = filters.state ? ` in ${stateName(filters.state)}` : "";
  const title = filters.q ? `No results for “${filters.q}”${where}` : `No services${where} yet`;
  const detail = filters.category
    ? `There's nothing in ${filters.category}${where} yet. Try another category or all states.`
    : "Try fewer words, another category or all states.";

  return (
    <div className="mt-5 flex flex-col items-center rounded-3xl border-2 border-dashed border-line bg-white/60 px-6 py-14 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-linear-to-br from-saffron to-flame text-ink">
        <SearchX className="h-6 w-6" aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-xl font-extrabold tracking-[-0.02em] sm:text-2xl">{title}</h2>
      <p className="mt-2 max-w-md text-muted">{detail}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2.5">
        {filters.state && (
          <Link href={hrefFor({ state: null })} className="rounded-full border border-line bg-white px-5 py-2.5 text-sm font-bold hover:border-accent">
            Search all states
          </Link>
        )}
        <Link href={basePath} className="rounded-full border border-line bg-white px-5 py-2.5 text-sm font-bold hover:border-accent">
          Clear filters
        </Link>
        {!inDashboard && (
          <Link href="/auth/signup?role=LISTER" className="rounded-full bg-linear-to-r from-saffron to-ember px-5 py-2.5 text-sm font-bold text-ink">
            List a service
          </Link>
        )}
      </div>
    </div>
  );
}
