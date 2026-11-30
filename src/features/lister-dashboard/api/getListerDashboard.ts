import { apiFetch } from "@/src/lib/api/client";
import { ListerDashboardResponse } from "../types/isterDashboard";
import { readApiError } from "@/src/lib/api/readApiError";

export async function getListerDashboard(): Promise<ListerDashboardResponse> {
  const response = await apiFetch("/api/v1/lister/dashboard", {
    method: "GET",
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to load lister dashboard analytics."));
  }

  return response.json();
}
