import { apiFetch } from "@/src/lib/api/client";
import type { AdminFeedbackItem } from "../types/adminFeedback";
import { readApiError } from "@/src/lib/api/readApiError";

export type AdminFeedbackStatus = "NEW" | "IN_PROGRESS" | "RESOLVED";

type UpdateAdminFeedbackStatusParams = {
  feedbackId: string;
  status: AdminFeedbackStatus;
  reason: string;
};

export async function updateAdminFeedbackStatus({
  feedbackId,
  status,
  reason,
}: UpdateAdminFeedbackStatusParams): Promise<AdminFeedbackItem> {
  const response = await apiFetch(
    `/api/v1/admin/feedback/${encodeURIComponent(feedbackId)}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status, reason }),
    },
  );

  if (!response.ok) {
    throw new Error(await readApiError(response, `Failed to update feedback status (${response.status})`));
  }

  return (await response.json()) as AdminFeedbackItem;
}
