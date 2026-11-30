"use client";

import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";

import { ReputationCard } from "@/src/features/lister-dashboard/ui/ReputationCard";
import { StatCard } from "@/src/features/lister-dashboard/ui/StatCard";
import { ListerListingRow } from "@/src/features/listing/ui/ListerListingRow";
import { useMyListings } from "@/src/features/listing/hooks/useMyListings";
import { useListerDashboard } from "@/src/features/lister-dashboard/hooks/useListerDashboard";
import {
  PageHeader,
  SectionHeader,
  buttonPrimary,
} from "@/src/shared/dashboard/PageHeader";
import { useAuthStore } from "@/src/features/auth/store/authStore";

export default function DashboardPage() {
  const firstName = useAuthStore((state) => state.user?.firstName);
  const { data, isLoading, isError, error } = useListerDashboard();
  const myListings = useMyListings();
  const recentListings = (myListings.data?.listings ?? []).slice(0, 4);
  // With no listings yet, the empty state below carries the "Create listing" button.
  const hasListings = recentListings.length > 0;

  const formatNumber = (value: number | null | undefined) =>
    value == null ? "—" : value.toLocaleString();

  return (
    <div className="space-y-6 sm:space-y-10">
      <PageHeader
        title={`Welcome back${firstName ? `, ${firstName}` : ""}`}
        description="Here's how your services are doing."
        actions={
          hasListings && (
            <Link href="/lister-dashboard/listings/new" className={buttonPrimary}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create listing
            </Link>
          )
        }
      />

      {isError && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error instanceof Error
            ? error.message
            : "Unable to load dashboard analytics. Please try again."}
        </div>
      )}

      {/* Rating lives in "Your reputation" below, so it isn't repeated here. */}
      <section className="grid grid-cols-3 gap-2 sm:gap-4">
        <StatCard
          label="Active listings"
          value={isLoading ? "..." : formatNumber(data?.activeListings)}
          description={
            isLoading
              ? "Loading analytics..."
              : `${formatNumber(data?.inactiveListings)} inactive listings`
          }
        />

        <StatCard
          label="Total views"
          value={isLoading ? "..." : formatNumber(data?.totalListingViews)}
          description="All-time listing views"
        />

        <StatCard
          label="Buyers served"
          value={isLoading ? "..." : formatNumber(data?.uniqueBuyersServed)}
          description={
            isLoading
              ? "Loading analytics..."
              : `${formatNumber(data?.servicesAvailedLast30Days)} services availed in 30 days`
          }
        />

      </section>

      <section className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div>
          <SectionHeader
            title="Your listings"
            description="The services you offer to the community."
            actions={
              <Link
                href="/lister-dashboard/listings"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky hover:underline hover:underline-offset-4"
              >
                View all
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />

          {myListings.isPending ? (
            <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white" aria-busy="true">
              {Array.from({ length: 2 }).map((_, i) => (
                <li key={i} className="flex animate-pulse gap-3 p-4 sm:p-5">
                  <div className="h-16 w-16 shrink-0 rounded-xl bg-background sm:h-20 sm:w-20" />
                  <div className="flex-1 space-y-2 pt-1">
                    <div className="h-4 w-2/3 rounded bg-background" />
                    <div className="h-3 w-1/2 rounded bg-background" />
                  </div>
                </li>
              ))}
            </ul>
          ) : recentListings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line bg-white px-5 py-8 text-center sm:px-6 sm:py-12">
              <p className="font-semibold text-ink">
                You haven&apos;t listed a service yet
              </p>
              <p className="mt-1 text-sm text-muted">
                List one and people in your city can find you.
              </p>
              <Link
                href="/lister-dashboard/listings/new"
                className={`${buttonPrimary} mt-5`}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Create listing
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
              {recentListings.map((listing) => (
                <li key={listing.id}>
                  <ListerListingRow listing={listing} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <ReputationCard
          loading={isLoading}
          averageRating={data?.averageRating}
          reviewCount={data?.approvedReviewCount}
          vouchCount={data?.activeVouchCount}
        />
      </section>
    </div>
  );
}
