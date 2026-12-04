"use client";

import PublicServicesPage from "./PublicServicesPage";

/**
 * Browse Services inside the buyer dashboard. Same search, filters and tiles
 * as the public /services page, with links kept inside the dashboard.
 */
export default function BuyerServicesPage() {
  return <PublicServicesPage basePath="/buyer-dashboard/services" variant="dashboard" />;
}
