import { BadgeCheck, ShieldAlert, Star } from "lucide-react";

const POINTS = [
  {
    icon: BadgeCheck,
    title: "Vouched-for providers",
    text: "Every provider needs two vouches from members who know them before they can post.",
  },
  {
    icon: Star,
    title: "Reviews from real customers",
    text: "Ratings come from community members who used the service.",
  },
  {
    icon: ShieldAlert,
    title: "Scam reports are reviewed",
    text: "Members can report a listing, and our admins review every report.",
  },
];

/** Slim band under the hero: why this marketplace is safer than a group chat. */
export function TrustBand() {
  return (
    <section aria-labelledby="trust-heading" className="border-b border-line bg-white">
      <div className="mx-auto grid max-w-7xl gap-4 px-5 py-8 sm:gap-8 sm:px-8 sm:py-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,2.2fr)] lg:items-center lg:gap-12">
        <h2 id="trust-heading" className="max-w-xs text-xl font-extrabold leading-tight sm:text-2xl tracking-[-0.025em] text-ink">
          Built on the trust the community already has
        </h2>
        <ul className="grid gap-4 sm:grid-cols-3 sm:gap-6">
          {POINTS.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-3.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center sm:h-10 sm:w-10 rounded-xl bg-pine-soft text-pine">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-[15px] font-bold text-ink sm:text-base">{title}</h3>
                <p className="mt-0.5 text-[13px] leading-5 text-muted sm:mt-1 sm:text-sm sm:leading-6">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
