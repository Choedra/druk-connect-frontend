"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
export function WebsiteVisitTracker() {
  const pathname = usePathname();
  useEffect(() => {
    if (
      !["www.bhutanesemarketplace.au", "bhutanesemarketplace.au"].includes(
        window.location.hostname,
      )
    )
      return;
    try {
      let id = localStorage.getItem("marketplace-visitor");
      if (!id) {
        id = crypto.randomUUID();
        localStorage.setItem("marketplace-visitor", id);
      }
      const day = new Date().toISOString().slice(0, 10);
      if (localStorage.getItem("marketplace-visit-day") === day) return;
      void fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/public/visits`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ visitorId: id }),
          keepalive: true,
          credentials: "omit",
        },
      )
        .then((r) => {
          if (r.ok) localStorage.setItem("marketplace-visit-day", day);
        })
        .catch(() => {});
    } catch {
      /* Analytics must not interrupt browsing. */
    }
  }, [pathname]);
  return null;
}
