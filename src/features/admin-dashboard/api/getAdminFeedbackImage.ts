import { apiFetch } from "@/src/lib/api/client";
import { readApiError } from "@/src/lib/api/readApiError";

export async function getAdminFeedbackImage(feedbackId: string): Promise<Blob> {
  const response = await apiFetch(
    `/api/v1/admin/feedback/${encodeURIComponent(feedbackId)}/image`,
    { method: "GET" },
  );

  if (!response.ok) {
    throw new Error(await readApiError(response, `Failed to fetch screenshot (${response.status})`));
  }

  return response.blob();
}
