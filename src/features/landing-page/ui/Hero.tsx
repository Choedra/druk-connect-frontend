import Link from "next/link";
import { BadgeCheck, Gift, Star } from "lucide-react";

import { LISTING_CATEGORIES } from "@/src/features/listing/constants/categories";
import { HeroBoard } from "./HeroBoard";
import { SearchForm } from "./SearchForm";

// Four quick links fit on one line under the search box; the rest live in the category strip.
const QUICK_CATEGORIES = LISTING_CATEGORIES.slice(0, 4);

const PROMISES = [
  { icon: Gift, text: "Free to browse and post" },
  { icon: BadgeCheck, text: "Every provider vouched for" },
  { icon: Star, text: "Reviews from real customers" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-line bg-canvas">
      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-5 py-7 sm:px-8 sm:pb-16 sm:pt-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-14 lg:pb-24 lg:pt-20">
        {/* Message and search */}
        <div className="min-w-0">
          <h1 className="max-w-2xl text-[2rem] font-extrabold leading-[1.08] tracking-[-0.035em] text-ink sm:text-6xl sm:leading-[1.04] lg:text-[3.6rem]">
            Buy, sell and find help from your community in Australia
          </h1>
          <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-muted sm:mt-6 sm:text-lg">
            The marketplace for Bhutanese people living in Australia. Rooms, food, jobs and trusted
            services from people near you.
          </p>

          <SearchForm compactOnPhone className="mt-5 max-w-2xl sm:mt-9" />

          <div className="no-scrollbar -mx-5 mt-3 flex items-center gap-2 overflow-x-auto px-5 sm:mx-0 sm:mt-5 sm:flex-wrap sm:overflow-visible sm:px-0">
            <span className="hidden text-sm text-muted sm:inline">Popular:</span>
            {QUICK_CATEGORIES.map((c) => (
              <Link
                key={c}
                href={`/services?category=${encodeURIComponent(c)}`}
                className="shrink-0 rounded-full border border-line bg-white px-3.5 py-1.5 text-sm font-medium text-ink transition-colors hover:border-sky hover:text-sky"
              >
                {c}
              </Link>
            ))}
          </div>

          <ul className="mt-10 hidden flex-wrap gap-x-6 gap-y-3 border-t border-line pt-6 sm:flex">
            {PROMISES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2 text-sm font-semibold text-ink">
                <Icon className="h-4.5 w-4.5 text-pine" aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        </div>

        {/* Live proof: the newest real listings */}
        {/* Phones go straight to "Services near you" instead of showing both. */}
        <div className="hidden sm:block">
          <HeroBoard />
        </div>
      </div>
    </section>
  );
}
