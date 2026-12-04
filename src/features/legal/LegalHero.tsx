import type { ReactNode } from "react";

/**
 * Warm page header for the terms and privacy pages, matching the
 * services page: soft glow, big heading with the last word in orange.
 */
export function LegalHero({
  title,
  accent,
  eyebrow,
  children,
}: {
  title: string;
  /** Last word of the heading, drawn in the orange gradient. */
  accent: string;
  eyebrow?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="relative isolate overflow-hidden border-b border-line">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_0%_0%,#ffd9b0,transparent_70%),radial-gradient(50%_70%_at_100%_10%,#ffc8d2,transparent_70%)]"
      />
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-16">
        {eyebrow}
        <h1 className="text-[2.2rem] font-extrabold leading-[1.05] tracking-[-0.04em] text-balance text-ink sm:text-5xl">
          {title}{" "}
          <span className="bg-linear-to-r from-accent-dark via-ember to-flame bg-clip-text text-transparent">
            {accent}
          </span>
        </h1>
        {children}
      </div>
    </header>
  );
}
