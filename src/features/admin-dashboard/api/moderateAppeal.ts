import { apiFetch } from "@/src/lib/api/client";
import type {
  ModerateAppealRequest,
  ModerateAppealResponse,
} from "../types/adminAppeal";
import { readApiError } from "@/src/lib/api/readApiError";

export async function moderateAppeal(
  appealId: string,
  data: ModerateAppealRequest,
): Promise<ModerateAppealResponse> {
  const response = await apiFetch(
    `/api/v1/admin/lister-scam/appeals/${encodeURIComponent(appealId)}/moderate`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    },
  );

  if (!response.ok) {
    throw new Error(await readApiError(response, `Failed to moderate appeal (${response.status})`));
  }

  return (await response.json()) as ModerateAppealResponse;
}
