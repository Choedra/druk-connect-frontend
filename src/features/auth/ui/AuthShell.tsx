import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, BadgeCheck, Gift, Star } from "lucide-react";

/**
 * Mobile-first page frame for sign in and sign up: warm glow, back button
 * and wordmark, then a single centred column.
 */
export function AuthShell({
  children,
  onBack,
  backHref = "/",
  backLabel = "Back to home",
  topSlot,
}: {
  children: ReactNode;
  /** Replaces the default "back to home" link with a button. */
  onBack?: () => void;
  /** Where the back link goes when there is no onBack. */
  backHref?: string;
  backLabel?: string;
  /** Rendered under the top bar, e.g. sign-up progress. */
  topSlot?: ReactNode;
}) {
  // Same width on every auth page, a little wider from tablet up.
  const column = "max-w-md sm:max-w-lg";
  const backClass =
    "grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-white/80 text-ink backdrop-blur transition-colors hover:border-accent";

  return (
    <main className="theme-warm relative isolate flex min-h-dvh flex-col overflow-hidden bg-cream text-ink">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[460px] bg-[radial-gradient(75%_65%_at_0%_0%,#ffd9b0,transparent_70%),radial-gradient(65%_60%_at_100%_10%,#ffc8d2,transparent_70%)]"
      />

      <header className={`mx-auto w-full ${column} px-5 pt-4 sm:pt-6`}>
        <div className="flex items-center gap-3">
          {onBack ? (
            <button type="button" onClick={onBack} aria-label={backLabel} className={backClass}>
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </button>
          ) : (
            <Link href={backHref} aria-label={backLabel} className={backClass}>
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </Link>
          )}
          <Link href="/" className="text-[1.05rem] font-extrabold tracking-[-0.025em] text-ink">
            Bhutanese <span className="bg-linear-to-r from-accent-dark to-flame bg-clip-text text-transparent">Marketplace</span>
          </Link>
        </div>
        {topSlot && <div className="mt-4">{topSlot}</div>}
      </header>

      <div className={`mx-auto flex w-full ${column} flex-1 flex-col px-5 pb-8 pt-5 sm:pb-5`}>{children}</div>
    </main>
  );
}

const PROMISES = [
  { icon: Gift, text: "Free to post" },
  { icon: BadgeCheck, text: "Vouched listers" },
  { icon: Star, text: "Real reviews" },
];

/** Trust points pinned to the bottom of short auth pages. */
export function AuthPromises() {
  return (
    <ul className="mt-auto flex items-center justify-center gap-4 pt-10 text-[13px] font-bold text-muted">
      {PROMISES.map(({ icon: Icon, text }) => (
        <li key={text} className="flex items-center gap-1.5">
          <Icon className="h-4 w-4 text-accent" aria-hidden="true" />
          {text}
        </li>
      ))}
    </ul>
  );
}

/** "Already a member? Sign in" style line under an auth card. */
export function AuthSwitch({ prompt, href, label }: { prompt: string; href: string; label: string }) {
  return (
    <p className="mt-6 text-center text-[15px] text-muted">
      {prompt}{" "}
      <Link href={href} className="font-extrabold text-accent-dark hover:underline hover:underline-offset-4">
        {label}
      </Link>
    </p>
  );
}

/** Orange information box for auth pages. */
export function AuthNotice({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="rounded-2xl border border-accent-line bg-accent-tint px-4 py-3 text-sm leading-6 text-accent-dark">
      {children}
    </p>
  );
}

/** Soft red error box for auth pages. */
export function AuthError({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="rounded-2xl border border-danger/20 bg-danger-tint px-4 py-3 text-sm leading-6 text-danger">
      {children}
    </div>
  );
}

/** White rounded card used for auth forms. */
export function AuthCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-3xl border border-line bg-white p-5 shadow-[0_24px_60px_-30px_rgba(20,22,42,0.3)] sm:p-6 ${className}`}>
      {children}
    </div>
  );
}
