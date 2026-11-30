import Link from "next/link";
import { ArrowUpRight, Eye, MapPin, Pencil, Store, Trash2 } from "lucide-react";

import type { Listing } from "../types/listing";

/** "$45", "$45.50" or "Free"; the same everywhere a lister sees their price. */
export function formatListingPrice(listing: Pick<Listing, "pricingType" | "rateAmount" | "currencyCode">) {
  if (listing.pricingType === "FREE") return "Free";
  if (listing.rateAmount == null) return "Price not set";
  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: listing.currencyCode || "AUD",
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: Number.isInteger(listing.rateAmount) ? 0 : 2,
  }).format(listing.rateAmount);
}

function imageSrc(url: string) {
  return url.startsWith("http") ? url : `${process.env.NEXT_PUBLIC_BACKEND_URL}${url}`;
}

const STATUS_STYLES: Record<string, string> = {
  ACTIVE: "bg-jade-tint text-jade",
  DRAFT: "bg-background text-muted",
  PAUSED: "bg-danger-tint text-danger",
};

export function ListingStatus({ status }: { status: string }) {
  const key = status.toUpperCase();
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[key] ?? "bg-background text-muted"}`}>
      {key.charAt(0) + key.slice(1).toLowerCase()}
    </span>
  );
}

/**
 * A lister's own listing as a compact row: photo, title, where, status, price and views.
 * With `onEdit`/`onDelete` it also shows labelled actions (My Listings); without, it is a
 * plain summary (dashboard home).
 */
export function ListerListingRow({
  listing,
  onEdit,
  onDelete,
  isDeleting = false,
}: {
  listing: Listing;
  onEdit?: (listing: Listing) => void;
  onDelete?: (listing: Listing) => void;
  isDeleting?: boolean;
}) {
  const image = listing.images[0];
  const hasActions = Boolean(onEdit || onDelete);

  return (
    <article className="p-4 sm:p-5">
      <div className="flex gap-3 sm:gap-4">
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-brand-tint sm:h-20 sm:w-20">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageSrc(image.imageUrl)} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="grid h-full w-full place-items-center text-brand">
              <Store className="h-5 w-5" aria-hidden="true" />
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <h3 className="truncate text-[15px] font-semibold text-ink">{listing.listingTitle}</h3>
            <p className="shrink-0 text-[15px] font-bold text-ink">{formatListingPrice(listing)}</p>
          </div>

          <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-faint" aria-hidden="true" />
            <span className="truncate">
              {[listing.suburb, listing.listingCategory].filter(Boolean).join(" · ")}
            </span>
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
            <ListingStatus status={listing.status} />
            <span className="inline-flex items-center gap-1">
              <Eye className="h-3.5 w-3.5 text-faint" aria-hidden="true" />
              {listing.views} {listing.views === 1 ? "view" : "views"}
            </span>
            <span>
              {listing.totalReviewer} {listing.totalReviewer === 1 ? "review" : "reviews"}
            </span>
          </div>
        </div>
      </div>

      {hasActions && (
        <div className="mt-3 flex items-center gap-2 sm:ml-24">
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(listing)}
              aria-label={`Edit ${listing.listingTitle}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-white px-3.5 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Edit
            </button>
          )}
          <Link
            href={`/services/${listing.id}`}
            aria-label={`View ${listing.listingTitle}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-white px-3.5 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
          >
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            View
          </Link>
          {onDelete && (
            // Kept apart on the far side so it isn't tapped by mistake.
            <button
              type="button"
              onClick={() => onDelete(listing)}
              disabled={isDeleting}
              aria-label={`Delete ${listing.listingTitle}`}
              className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-danger transition-colors hover:bg-danger-tint disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              {isDeleting ? "Deleting…" : "Delete"}
            </button>
          )}
        </div>
      )}
    </article>
  );
}
