import { apiFetch } from "@/src/lib/api/client";
import type { GivenVouchesResponse } from "../types/vouchRequest";
import { readApiError } from "@/src/lib/api/readApiError";

export async function getGivenVouches(): Promise<GivenVouchesResponse> {
  const response = await apiFetch("/api/v1/vouch-requests/me/given-vouches", {
    method: "GET",
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to load your given vouches."));
  }

  return response.json();
}
