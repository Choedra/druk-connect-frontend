import { BadgeCheck, ShieldCheck, Star } from "lucide-react";

import { Reveal } from "./Reveal";

const POINTS = [
  { icon: BadgeCheck, title: "Vouched-for listers", text: "Every lister needs two vouches from members who know them before they can post." },
  { icon: Star, title: "Reviews from real customers", text: "Ratings come from community members who used the service." },
  { icon: ShieldCheck, title: "Scam reports are reviewed", text: "Members can report a listing, and our admins review every report." },
];

export function Trust() {
  return (
    <section aria-labelledby="trust-heading" className="py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <Reveal className="max-w-2xl">
          <p className="text-sm font-bold text-accent-dark">Why it&apos;s safer</p>
          <h2 id="trust-heading" className="mt-1 text-[1.75rem] font-extrabold leading-tight tracking-[-0.035em] text-ink sm:text-4xl">
            Built on the trust the community already has
          </h2>
        </Reveal>
        <ul className="mt-7 grid gap-3 sm:mt-10 sm:grid-cols-3 sm:gap-5">
          {POINTS.map(({ icon: Icon, title, text }, i) => (
            <li key={title}>
              <Reveal delay={i * 0.08} className="h-full">
                <div className="flex h-full gap-4 rounded-3xl border border-line bg-white p-5 sm:flex-col sm:p-7">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-saffron to-flame text-white">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-ink sm:text-lg">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted sm:text-[15px]">{text}</p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
