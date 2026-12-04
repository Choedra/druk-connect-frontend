"use client";

import Link from "next/link";
import { ArrowRight, ChevronRight, Star, Users } from "lucide-react";

import { useBuyerDashboard } from "@/src/features/buyer-dashboard/hooks/useBuyerDashboard";
import { useListings } from "@/src/features/listing/hooks/useListings";
import {
  ListingTile,
  ListingTileSkeleton,
} from "@/src/features/landing-page/modern/ListingTile";
import { SearchBar } from "@/src/features/landing-page/modern/SearchBar";
import { useAuthStore } from "@/src/features/auth/store/authStore";
import { PageHeader, SectionHeader } from "@/src/shared/dashboard/PageHeader";
import { StatCard } from "@/src/features/lister-dashboard/ui/StatCard";

export default function BuyerDashboardPage() {
  const { data: dashboard, isPending, isError } = useBuyerDashboard();
  const {
    data: listingsData,
    isPending: isListingsPending,
    isError: isListingsError,
  } = useListings(1, 4);
  const firstName = useAuthStore((state) => state.user?.firstName);

  const recommendedServices = listingsData?.listings ?? [];
  const statValue = (value: number | undefined) =>
    isPending || isError || value === undefined ? "—" : String(value);

  const attention = dashboard
    ? [
        {
          count: dashboard.pendingVouchRequestsReceived,
          label:
            dashboard.pendingVouchRequestsReceived === 1
              ? "vouch request waiting for you"
              : "vouch requests waiting for you",
          href: "/buyer-dashboard/requests",
          icon: Users,
        },
        {
          count: dashboard.pendingReviewInvitationCount,
          label:
            dashboard.pendingReviewInvitationCount === 1
              ? "service to review"
              : "services to review",
          href: "/buyer-dashboard/service-availed-history",
          icon: Star,
        },
      ].filter((item) => item.count > 0)
    : [];

  return (
    <div className="space-y-7 sm:space-y-10">
      <div>
        <PageHeader
          title={
            <>
              Welcome back
              {firstName && (
                <>
                  ,{" "}
                  <span className="bg-linear-to-r from-accent-dark via-ember to-flame bg-clip-text text-transparent">
                    {firstName}
                  </span>
                </>
              )}
            </>
          }
          description="Find trusted services from the Bhutanese community and keep track of your activity."
        />
        <SearchBar action="/buyer-dashboard/services" className="-mt-1 max-w-3xl" />
      </div>

      {/* Things to act on */}
      {attention.length > 0 && (
        <section aria-label="Needs your attention" className="grid gap-3 sm:grid-cols-2">
          {attention.map(({ count, label, href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="group flex items-center gap-4 rounded-3xl border border-accent-line bg-white px-5 py-4 shadow-[0_18px_40px_-28px_rgba(255,122,26,0.6)] transition-colors hover:border-accent"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-saffron to-flame text-ink">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-[15px] text-ink">
                <span className="font-extrabold">{count}</span> {label}
              </span>
              <ChevronRight
                className="ml-auto h-5 w-5 text-accent transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                aria-hidden="true"
              />
            </Link>
          ))}
        </section>
      )}

      {/* Stats */}
      <section aria-label="Your activity" className="grid grid-cols-3 gap-2 sm:gap-4">
        <StatCard
          label="Services"
          value={statValue(dashboard?.servicesAvailedCount)}
          description="Services you've availed"
        />
        <StatCard
          label="Listers"
          value={statValue(dashboard?.uniqueProvidersUsed)}
          description="Unique listers used"
        />
        <StatCard
          label="Reviews"
          value={statValue(dashboard?.submittedReviewCount)}
          description="Your submitted reviews"
        />
      </section>

      {isError && (
        <p className="text-sm text-danger" role="alert">
          Unable to load your dashboard statistics. Please try again later.
        </p>
      )}

      {/* Recommended services */}
      <section>
        <SectionHeader
          title="Services you might need"
          description="Explore services from the community."
          actions={
            <Link
              href="/buyer-dashboard/services"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-accent-dark hover:underline hover:underline-offset-4"
            >
              View all
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />

        {isListingsPending ? (
          <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4" aria-busy="true">
            {Array.from({ length: 4 }).map((_, i) => (
              <li key={i}>
                <ListingTileSkeleton />
              </li>
            ))}
          </ul>
        ) : isListingsError ? (
          <p className="rounded-3xl border border-line bg-white px-5 py-8 text-center text-sm text-danger">
            Unable to load services. Please try again later.
          </p>
        ) : recommendedServices.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-line bg-white px-5 py-10 text-center text-sm text-muted">
            No services are available right now.
          </p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {recommendedServices.map((service) => (
              <li key={service.id}>
                <ListingTile listing={service} hrefBase="/buyer-dashboard/services" />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
