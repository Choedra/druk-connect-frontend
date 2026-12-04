import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";

/** Full-width "Have a service to offer?" call to action under listing grids. */
export function ListServiceStrip({ place = "" }: { place?: string }) {
  return (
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
  );
}
