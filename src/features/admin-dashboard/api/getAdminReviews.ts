import { apiFetch } from "@/src/lib/api/client";
import { AdminReviewsResponse } from "../../reviews/types/reviews";
import { readApiError } from "@/src/lib/api/readApiError";

export interface GetAdminReviewsParams {
  page?: number;
  size?: number;
}

export async function getAdminReviews(
  params: GetAdminReviewsParams = {},
): Promise<AdminReviewsResponse> {
  const page = params.page ?? 1;
  const size = params.size ?? 10;

  const response = await apiFetch(
    `/api/v1/admin/reviews?page=${page}&size=${size}`,
    {
      method: "GET",
    },
  );

  if (!response.ok) {
    throw new Error(await readApiError(response, "Failed to fetch admin reviews"));
  }

  return response.json();
}
