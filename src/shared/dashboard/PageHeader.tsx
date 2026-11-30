import Link from "next/link";
import { ArrowLeft } from "lucide-react";

type PageHeaderProps = {
  title: React.ReactNode;
  /** One short sentence under the title. */
  description?: React.ReactNode;
  /** Buttons or links shown on the right (below the title on phones). */
  actions?: React.ReactNode;
  /** Optional link back to a parent page. */
  back?: { href: string; label: string };
};

/**
 * The one page header used on every dashboard page (buyer, lister, admin),
 * so titles, spacing and actions line up everywhere.
 */
export function PageHeader({ title, description, actions, back }: PageHeaderProps) {
  return (
    <header className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between sm:gap-5">
      <div className="min-w-0">
        {back && (
          <Link
            href={back.href}
            className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-sky"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {back.label}
          </Link>
        )}
        <h1 className="text-[1.75rem] font-extrabold leading-[1.1] tracking-[-0.03em] text-ink sm:text-4xl">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 max-w-2xl text-sm leading-[1.4rem] text-muted sm:mt-2 sm:text-[15px] sm:leading-6">{description}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

/** Heading for a section inside a page. */
export function SectionHeader({
  title,
  description,
  actions,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:mb-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className="text-lg font-bold tracking-[-0.015em] text-ink sm:text-xl">{title}</h2>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}

/** Shared button styles for page-header actions. */
export const buttonPrimary =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-sky px-5 text-sm font-semibold text-white shadow-[0_8px_20px_-10px_rgba(47,111,237,0.7)] transition-colors hover:bg-sky-dark disabled:cursor-not-allowed disabled:opacity-60";
export const buttonSecondary =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full border border-line bg-white px-5 text-sm font-semibold text-ink transition-colors hover:border-ink/25 disabled:cursor-not-allowed disabled:opacity-60";
