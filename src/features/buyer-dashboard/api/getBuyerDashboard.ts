import { apiFetch } from "@/src/lib/api/client";
import type { BuyerDashboardResponse } from "../types/buyerDashboard";
import { readApiError } from "@/src/lib/api/readApiError";

export async function getBuyerDashboard(): Promise<BuyerDashboardResponse> {
  const response = await apiFetch("/api/v1/buyer/dashboard", {
    method: "GET",
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to load buyer dashboard analytics."));
  }

  return response.json();
}
