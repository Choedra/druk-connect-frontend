import Link from "next/link";

import { LISTING_CATEGORIES, LISTING_STATES } from "@/src/features/listing/constants/categories";
import { Brand } from "./Brand";

const COLUMNS = [
  { title: "Services", links: LISTING_CATEGORIES.slice(0, 4).map((c) => ({ label: c, href: `/services?category=${encodeURIComponent(c)}` })) },
  { title: "States", links: LISTING_STATES.slice(0, 4).map((s) => ({ label: s.name, href: `/services?state=${s.code}` })) },
  {
    title: "Account",
    links: [
      { label: "Sign up to List", href: "/auth/signup?role=LISTER" },
      { label: "Sign up to Vouch", href: "/auth/signup?role=BUYER" },
      { label: "Sign in", href: "/auth/login" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-mist">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-8 sm:py-16 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Brand />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted sm:text-base">Trusted services from the Bhutanese community across Australia.</p>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7 lg:col-start-6">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="text-sm font-bold text-ink">{col.title}</h3>
              <ul className="mt-3 flex flex-col gap-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="text-sm text-muted transition-colors hover:text-ink">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-sm text-muted sm:flex-row sm:justify-between sm:px-8">
          <p>© {new Date().getFullYear()} Bhutanese Marketplace</p>
          <p className="flex gap-6">
            <Link href="/privacy" className="hover:text-ink">Privacy</Link>
            <Link href="/terms" className="hover:text-ink">Terms</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
