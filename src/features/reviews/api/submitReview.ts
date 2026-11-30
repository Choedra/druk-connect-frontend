import { apiFetch } from "@/src/lib/api/client";
import { SubmitReviewData, SubmitReviewResponse } from "../types/reviews";
import { readApiError } from "@/src/lib/api/readApiError";

export async function submitReview(
  listingId: string,
  data: SubmitReviewData,
): Promise<SubmitReviewResponse> {
  const response = await apiFetch(`/api/v1/listings/${listingId}/reviews`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Failed to submit review"));
  }

  return response.json();
}
