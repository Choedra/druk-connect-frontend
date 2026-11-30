import type { ListingDetails } from "../types/listing";
import { readApiError } from "@/src/lib/api/readApiError";

export async function getListingById(
  listingId: string,
): Promise<ListingDetails> {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/listings/${listingId}`,
    {
      method: "GET",
      cache: "no-store",
    },
  );

  if (!res.ok) {
    throw new Error(await readApiError(res, "Failed to fetch listing"));
  }

  return res.json();
}
