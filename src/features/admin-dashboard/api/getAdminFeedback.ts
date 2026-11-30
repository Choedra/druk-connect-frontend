import { apiFetch } from "@/src/lib/api/client";
import type { AdminFeedbackResponse } from "../types/adminFeedback";
import { readApiError } from "@/src/lib/api/readApiError";

type GetAdminFeedbackParams = {
  page?: number;
  size?: number;
};

export async function getAdminFeedback({
  page = 1,
  size = 20,
}: GetAdminFeedbackParams = {}): Promise<AdminFeedbackResponse> {
  const params = new URLSearchParams({
    page: String(page),
    size: String(size),
  });

  const response = await apiFetch(
    `/api/v1/admin/feedback?${params.toString()}`,
    {
      method: "GET",
    },
  );

  if (!response.ok) {
    throw new Error(await readApiError(response, `Failed to fetch feedback (${response.status})`));
  }

  return (await response.json()) as AdminFeedbackResponse;
}
