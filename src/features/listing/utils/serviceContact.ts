import type { ListingDetails } from "../types/listing";

export function serviceLocation(listing: Pick<ListingDetails, "suburb" | "state" | "postcode">): string {
  return [listing.suburb, listing.state, listing.postcode].filter(Boolean).join(", ");
}

export function whatsAppEnquiryUrl(listing: ListingDetails, origin: string): string | null {
  if (!listing.lister.whatsappLink) return null;
  const url = new URL(listing.lister.whatsappLink);
  const listingUrl = new URL(`/services/${encodeURIComponent(listing.id)}`, origin).toString();
  const message = `Hi! I found your service "${listing.listingTitle}" on Bhutanese Marketplace.

Is this service currently available? Could you please share your available dates/times, pricing, and the areas you cover? I can send you my preferred date and suburb.

${listingUrl}

Thank you!`;
  url.searchParams.set("text", message);
  return url.toString();
}
