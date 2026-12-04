import Link from "next/link";
import { MapPin, Star } from "lucide-react";

import { getCategoryMeta } from "@/src/features/listing/constants/categories";
import type { ListingSearchResult } from "@/src/features/listing/types/listing";
import { getPriceLabel, resolveImageUrl } from "../ui/ListingCard";

/** Listing card used on the landing page, /services and the buyer dashboard. */
export function ListingTile({
  listing,
  compact = false,
  hrefBase = "/services",
}: {
  listing: ListingSearchResult;
  compact?: boolean;
  /** Where the detail page lives, e.g. "/buyer-dashboard/services". */
  hrefBase?: string;
}) {
  const meta = getCategoryMeta(listing.listingCategory);
  const Icon = meta.icon;
  const image = [...(listing.images ?? [])].sort((a, b) => a.sortOrder - b.sortOrder)[0];
  const imageUrl = image ? resolveImageUrl(image.imageUrl) : null;
  const location = [listing.suburb, listing.state].filter(Boolean).join(", ");
  const free = listing.pricingType === "FREE";

  return (
    <Link
      href={`${hrefBase}/${listing.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_50px_-24px_rgba(20,22,42,0.35)] active:scale-[0.98] motion-reduce:transition-none"
    >
      <div className={`relative ${compact ? "aspect-video" : "aspect-4/3"} overflow-hidden ${imageUrl ? "bg-mist" : meta.tile}`}>
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- images come from the backend host
          <img src={imageUrl} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />
        ) : (
          <div className="grid h-full place-items-center">
            <Icon className="h-11 w-11 opacity-80" strokeWidth={1.5} aria-hidden="true" />
          </div>
        )}
        <span className="absolute left-2.5 top-2.5 max-w-[85%] truncate rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-ink shadow-sm sm:text-xs">
          {listing.listingCategory}
        </span>
      </div>
      <div className={`flex flex-1 flex-col ${compact ? "p-3" : "p-3.5 sm:p-4"}`}>
        <div className="flex items-center justify-between gap-2">
          <p className={`font-extrabold ${compact ? "text-base" : "text-[15px] sm:text-lg"} ${free ? "text-pine" : "text-ink"}`}>{getPriceLabel(listing)}</p>
          {listing.averageRatingStar > 0 && (
            <p className="flex shrink-0 items-center gap-1 text-xs font-bold text-ink sm:text-sm">
              <Star className="h-3.5 w-3.5 fill-[#f5a524] text-[#f5a524]" aria-hidden="true" />
              {listing.averageRatingStar.toFixed(1)}
              <span className="sr-only">average rating</span>
            </p>
          )}
        </div>
        <h3 className={`mt-0.5 ${compact ? "line-clamp-1" : "line-clamp-2 sm:text-[15px]"} text-sm font-semibold leading-snug text-ink`}>{listing.listingTitle}</h3>
        <div className={`mt-auto space-y-0.5 text-xs text-muted sm:text-[13px] ${compact ? "pt-1.5" : "pt-3"}`}>
          {location && (
            <p className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{location}</span>
            </p>
          )}
          {listing.listerName && !compact && <p className="truncate">By {listing.listerName}</p>}
        </div>
      </div>
    </Link>
  );
}

export function ListingTileSkeleton({ compact = false }: { compact?: boolean }) {
  return (
    <div aria-hidden="true" className="overflow-hidden rounded-3xl border border-line bg-white">
      <div className={`${compact ? "aspect-video" : "aspect-4/3"} animate-pulse bg-mist`} />
      <div className="space-y-2 p-4">
        <div className="h-4 w-16 animate-pulse rounded bg-line/70" />
        <div className="h-3.5 w-4/5 animate-pulse rounded bg-line/70" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-line/70" />
      </div>
    </div>
  );
}
