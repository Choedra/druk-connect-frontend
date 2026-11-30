import { apiFetch } from "@/src/lib/api/client";
import type {
  SubmitMicroFeedbackRequest,
  SubmitMicroFeedbackResponse,
} from "../types/feedback";
import { readApiError } from "@/src/lib/api/readApiError";

export async function submitMicroFeedback(
  data: SubmitMicroFeedbackRequest,
): Promise<SubmitMicroFeedbackResponse> {
  const response = await apiFetch("/api/v1/feedback/micro", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, `Failed to submit feedback (${response.status})`));
  }

  return (await response.json()) as SubmitMicroFeedbackResponse;
}
