import Link from "next/link";
import { MapPin, Star } from "lucide-react";

import { getCategoryMeta } from "@/src/features/listing/constants/categories";
import type { ListingSearchResult } from "@/src/features/listing/types/listing";
import { formatListingPrice } from "@/src/features/listing/ui/ListerListingRow";

/** A service as a compact row (photo, title, price, place) for phone-sized lists. */
export function ServiceRow({
  listing,
  hrefBase = "/buyer-dashboard/services",
}: {
  listing: ListingSearchResult;
  hrefBase?: string;
}) {
  const meta = getCategoryMeta(listing.listingCategory);
  const Icon = meta.icon;
  const image = [...(listing.images ?? [])].sort((a, b) => a.sortOrder - b.sortOrder)[0];
  const location = [listing.suburb, listing.state].filter(Boolean).join(", ");
  const price =
    listing.pricingType === "PAID" && listing.rateAmount == null
      ? "Contact provider"
      : formatListingPrice(listing);

  return (
    <Link href={`${hrefBase}/${listing.id}`} className="flex gap-3 p-4">
      <div className={`grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl ${image ? "bg-canvas" : meta.tile}`}>
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element -- images come from the backend host
          <img
            src={image.imageUrl.startsWith("http") ? image.imageUrl : `${process.env.NEXT_PUBLIC_BACKEND_URL}${image.imageUrl}`}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <Icon className="h-6 w-6" aria-hidden="true" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <h3 className="truncate text-[15px] font-semibold text-ink">{listing.listingTitle}</h3>
          <p className="shrink-0 text-[15px] font-bold text-ink">{price}</p>
        </div>
        <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-faint" aria-hidden="true" />
          <span className="truncate">{location || listing.listingCategory}</span>
        </p>
        <p className="mt-1 flex items-center gap-1 text-xs text-muted">
          {listing.averageRatingStar > 0 && (
            <>
              <Star className="h-3.5 w-3.5 shrink-0 fill-[#f5a524] text-[#f5a524]" aria-hidden="true" />
              <span className="font-semibold text-ink">{listing.averageRatingStar.toFixed(1)}</span>
              <span aria-hidden="true">·</span>
            </>
          )}
          <span className="truncate">
            {listing.listerName ? `By ${listing.listerName}` : listing.listingCategory}
          </span>
        </p>
      </div>
    </Link>
  );
}
