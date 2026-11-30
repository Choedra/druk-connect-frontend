import { apiFetch } from "@/src/lib/api/client";
import { AdminDashboardResponse } from "../types/admin-dashboard";
import { readApiError } from "@/src/lib/api/readApiError";

export async function getAdminDashboard(): Promise<AdminDashboardResponse> {
  const response = await apiFetch("/api/v1/admin/dashboard", {
    method: "GET",
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to load admin dashboard analytics."));
  }

  return response.json();
}
