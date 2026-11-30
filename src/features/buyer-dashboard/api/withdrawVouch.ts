import { apiFetch } from "@/src/lib/api/client";
import {
  WithdrawVouchRequest,
  WithdrawVouchResponse,
} from "../types/vouchRequest";
import { readApiError } from "@/src/lib/api/readApiError";

export async function withdrawVouch(
  vouchId: string,
  data: WithdrawVouchRequest,
): Promise<WithdrawVouchResponse> {
  const response = await apiFetch(
    `/api/v1/vouch-requests/vouches/${vouchId}/withdraw`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    },
  );

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to submit vouch withdrawal request."));
  }

  return response.json();
}
