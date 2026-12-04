import { MapPin, Search } from "lucide-react";

import { LISTING_STATES } from "@/src/features/listing/constants/categories";

type SearchBarProps = {
  /** Where the form submits (GET). */
  action?: string;
  defaultQuery?: string;
  defaultState?: string;
  /** Kept as a hidden field so a search stays inside the chosen category. */
  category?: string;
  className?: string;
};

/** Pill search bar (what + state + Search) shared by the landing hero and /services. */
export function SearchBar({ action = "/services", defaultQuery, defaultState, category, className = "" }: SearchBarProps) {
  return (
    <form
      action={action}
      role="search"
      className={`flex flex-col gap-1.5 rounded-3xl border border-line bg-white p-2 shadow-[0_24px_60px_-28px_rgba(20,22,42,0.3)] sm:flex-row sm:items-center sm:rounded-full ${className}`}
    >
      {category && <input type="hidden" name="category" value={category} />}
      <label className="flex min-w-0 flex-1 items-center gap-3 px-3.5">
        <Search className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
        <span className="sr-only">What do you need help with?</span>
        <input
          name="q"
          type="search"
          defaultValue={defaultQuery}
          placeholder="What do you need help with?"
          className="w-full bg-transparent py-3 text-base text-ink placeholder:text-faint focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
      </label>
      <label className="flex items-center gap-3 border-t border-line px-3.5 sm:border-l sm:border-t-0">
        <MapPin className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
        <span className="sr-only">State</span>
        <select name="state" defaultValue={defaultState ?? ""} className="w-full cursor-pointer bg-transparent py-3 text-base text-ink focus:outline-none sm:w-36">
          <option value="">All states</option>
          {LISTING_STATES.map((s) => (
            <option key={s.code} value={s.code}>
              {s.name}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        className="rounded-2xl bg-linear-to-r from-saffron to-ember px-7 py-3.5 text-base font-bold text-ink shadow-[0_10px_24px_-10px_rgba(255,122,26,0.8)] transition-transform hover:scale-[1.02] active:scale-[0.97] sm:rounded-full"
      >
        Search
      </button>
    </form>
  );
}
