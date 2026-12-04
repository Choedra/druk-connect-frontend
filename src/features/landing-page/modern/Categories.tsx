import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { CATEGORY_META, LISTING_CATEGORIES } from "@/src/features/listing/constants/categories";
import { Reveal } from "./Reveal";

export function Categories() {
  return (
    <section id="categories" className="scroll-mt-20 py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <Reveal className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-accent-dark">Categories</p>
            <h2 className="mt-1 text-[1.75rem] font-extrabold tracking-[-0.035em] text-ink sm:text-4xl">What are you looking for?</h2>
          </div>
          <Link href="/services" className="hidden items-center gap-1 text-sm font-bold text-ink hover:text-accent-dark sm:inline-flex">
            All services <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Reveal>

        <ul className="mt-6 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-4 lg:grid-cols-4">
          {LISTING_CATEGORIES.map((name, i) => {
            const { icon: Icon, description, tile } = CATEGORY_META[name];
            return (
              <li key={name}>
                <Reveal delay={i * 0.04} className="h-full">
                  <Link
                    href={`/services?category=${encodeURIComponent(name)}`}
                    className="group relative flex h-full flex-col gap-4 rounded-3xl border border-line bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-transparent hover:shadow-[0_18px_44px_-22px_rgba(20,22,42,0.35)] active:scale-[0.98] motion-reduce:transition-none sm:p-5"
                  >
                    <span className={`grid h-11 w-11 place-items-center rounded-2xl ${tile}`}>
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-[15px] font-bold leading-tight text-ink sm:text-base">{name}</span>
                      <span className="mt-1 block text-xs leading-snug text-muted sm:text-[13px]">{description}</span>
                    </span>
                    <ArrowUpRight className="absolute right-4 top-4 h-4 w-4 text-faint transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden="true" />
                  </Link>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
