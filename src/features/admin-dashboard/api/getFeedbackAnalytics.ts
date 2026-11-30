import { apiFetch } from "@/src/lib/api/client";
import type { FeedbackAnalytics } from "../types/feedbackAnalytics";
import { readApiError } from "@/src/lib/api/readApiError";

export async function getFeedbackAnalytics(): Promise<FeedbackAnalytics> {
  const response = await apiFetch("/api/v1/admin/feedback/dashboard", {
    method: "GET",
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, `Failed to fetch feedback analytics (${response.status})`));
  }

  return (await response.json()) as FeedbackAnalytics;
}
