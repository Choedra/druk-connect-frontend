import { MapPin, Search } from "lucide-react";

import { LISTING_STATES } from "@/src/features/listing/constants/categories";

type SearchFormProps = {
  /** Results page the form submits to. */
  action?: string;
  defaultQuery?: string;
  /** State code, e.g. "VIC". */
  defaultState?: string;
  /** Keeps the current category when searching from /services. */
  category?: string;
  /** Hide the state picker (on /services the state lives in the filter bar). */
  showState?: boolean;
  /** Keep input and button on one row on phones too (use with showState={false}). */
  singleRow?: boolean;
  /** One row on phones, without the state picker; wider screens keep the full form. */
  compactOnPhone?: boolean;
  size?: "lg" | "md";
  className?: string;
};

/**
 * Plain GET form to /services, so it works without JavaScript and the
 * results page reads everything from the URL.
 */
export function SearchForm({
  action = "/services",
  defaultQuery = "",
  defaultState = "",
  category,
  showState = true,
  singleRow = false,
  compactOnPhone = false,
  size = "lg",
  className = "",
}: SearchFormProps) {
  const lg = size === "lg";

  return (
    <form
      action={action}
      role="search"
      className={`flex gap-2 border border-line bg-white text-left ${
        singleRow
          ? "items-center rounded-full p-1.5"
          : compactOnPhone
            ? "items-center rounded-full p-1.5 sm:p-2"
            : "flex-col rounded-3xl p-2 sm:flex-row sm:items-center sm:rounded-full"
      } ${
        lg ? "shadow-[0_24px_60px_-24px_rgba(15,23,42,0.25)]" : ""
      } ${className}`}
    >
      <label
        className={`flex min-w-0 flex-1 items-center gap-3 ${singleRow ? "px-3" : compactOnPhone ? "px-3 sm:px-4" : "px-4"} ${lg ? "py-2.5" : "py-1.5"}`}
      >
        <Search className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
        <span className="sr-only">What do you need help with?</span>
        <input
          name="q"
          type="search"
          defaultValue={defaultQuery}
          placeholder={singleRow || compactOnPhone ? "Search services" : "Search services or providers"}
          className="w-full bg-transparent text-base text-ink placeholder:text-faint focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
      </label>

      {showState ? (
        <label
          className={`items-center gap-2 border-t border-line px-4 sm:flex sm:border-l sm:border-t-0 ${
            compactOnPhone ? "hidden" : "flex"
          } ${lg ? "py-2.5" : "py-1.5"}`}
        >
          <MapPin className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
          <span className="sr-only">State</span>
          <select
            name="state"
            defaultValue={defaultState}
            className="w-full cursor-pointer truncate bg-transparent pr-1 text-base text-ink focus:outline-none sm:w-36"
          >
            <option value="">All states</option>
            {LISTING_STATES.map((s) => (
              <option key={s.code} value={s.code}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
      ) : (
        defaultState && (
          <input type="hidden" name="state" value={defaultState} />
        )
      )}

      {category && <input type="hidden" name="category" value={category} />}

      <button
        type="submit"
        className={`rounded-full bg-sky font-semibold text-white transition-colors hover:bg-sky-dark ${
          compactOnPhone ? "px-5 py-2.5 sm:px-7 sm:py-3.5" : lg ? "px-7 py-3.5" : "px-6 py-2.5"
        }`}
      >
        Search
      </button>
    </form>
  );
}
