import { apiFetch } from "@/src/lib/api/client";
import { useAuthStore } from "../../auth/store/authStore";
import type {
  IncomingVouchRequest,
  RespondVouchRequestResponse,
} from "../types/vouchRequest";
import { readApiError } from "@/src/lib/api/readApiError";

export async function getIncomingVouchRequests(): Promise<
  IncomingVouchRequest[]
> {
  const response = await apiFetch("/api/v1/vouch-requests/me/incoming", {
    method: "GET",
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to load incoming vouch requests."));
  }

  return response.json();
}
