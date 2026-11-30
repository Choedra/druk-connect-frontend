import { apiFetch } from "@/src/lib/api/client";
import {
  ModerateReviewData,
  ReviewModerationResponse,
} from "../../reviews/types/reviews";
import { readApiError } from "@/src/lib/api/readApiError";

export async function moderateReview(
  reviewId: string,
  data: ModerateReviewData,
): Promise<ReviewModerationResponse> {
  const response = await apiFetch(
    `/api/v1/admin/reviews/${reviewId}/approveOrReject`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    },
  );

  if (!response.ok) {
    throw new Error(await readApiError(response, "Failed to moderate review"));
  }

  return response.json();
}
