import type { ListingsResponse, SearchListingsParams } from "../types/listing";
import { readApiError } from "@/src/lib/api/readApiError";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

export async function searchListings(
  params: SearchListingsParams = {},
): Promise<ListingsResponse> {
  const searchParams = new URLSearchParams();

  searchParams.set("page", String(params.page ?? 1));
  searchParams.set("size", String(params.size ?? 10));

  if (params.category) {
    searchParams.set("category", params.category);
  }

  if (params.state) {
    searchParams.set("state", params.state);
  }

  if (params.q) {
    searchParams.set("q", params.q);
  }

  const res = await fetch(
    `${BACKEND_URL}/api/v1/listings/search?${searchParams.toString()}`,
    {
      method: "GET",
    },
  );

  if (!res.ok) {
    throw new Error(await readApiError(res, "Failed to search listings"));
  }

  return res.json();
}
