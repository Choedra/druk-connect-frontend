"use client";
import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getServiceAvailmentHistory,
  sendReviewRequest,
} from "../../reviews/api/reviewRequests";
import { useAuthStore } from "../../auth/store/authStore";
import { PageHeader, buttonPrimary } from "@/src/shared/dashboard/PageHeader";
import { RefreshCw } from "lucide-react";

const smallButton =
  "inline-flex h-9 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50";

export function ServiceAvailedHistory() {
  const [page, setPage] = useState(1);
  const [requested, setRequested] = useState<string[]>([]);
  const client = useQueryClient();
  const invitation = useMutation({
    mutationFn: (record: {
      listingId: string;
      buyerUserId: string;
      availmentId: string;
    }) => sendReviewRequest(record.listingId, record.buyerUserId),
    onSuccess: (_response, record) => {
      setRequested((current) => [...new Set([...current, record.availmentId])]);
      void client.invalidateQueries({
        queryKey: ["review-recipients", record.listingId],
      });
    },
  });
  const user = useAuthStore((state) => state.user);
  const buyer = user?.accessType === "BUYER";
  const history = useQuery({
    queryKey: ["service-availed-history", user?.id, page],
    queryFn: () => getServiceAvailmentHistory(page),
    enabled: Boolean(user),
    retry: false,
    refetchInterval: 10000,
  });
  return (
    <section className="space-y-6">
      <PageHeader
        title="Service Availed History"
        description={
          buyer
            ? "Services providers have marked as availed by you."
            : "Services you have marked as availed by Buyers."
        }
        actions={
          <button
            type="button"
            disabled={history.isFetching}
            onClick={() => {
              void history.refetch();
            }}
            className={`${smallButton} border border-line bg-white text-ink hover:border-ink/25`}
          >
            <RefreshCw className={`h-4 w-4 ${history.isFetching ? "animate-spin" : ""}`} aria-hidden="true" />
            {history.isFetching ? "Refreshing…" : "Refresh"}
          </button>
        }
      />
      {invitation.isSuccess && (
        <p role="status" className="rounded-2xl bg-brand-tint p-4 text-sm">
          {invitation.data.message} Sent to {invitation.data.buyerName}.
        </p>
      )}
      {invitation.error && (
        <p role="alert" className="rounded-2xl bg-danger-tint p-4 text-sm text-danger">
          {invitation.error.message}
        </p>
      )}
      {history.isPending && <p role="status" className="text-sm text-muted">Loading history…</p>}
      {history.error && (
        <p role="alert" className="rounded-2xl bg-danger-tint p-4 text-sm text-danger">
          {history.error.message}
        </p>
      )}
      {history.data?.availments?.length === 0 && (
        <div className="rounded-2xl border border-dashed border-line bg-white px-5 py-8 text-center">
          <p className="font-semibold text-ink">Nothing here yet</p>
          <p className="mt-1 text-sm text-muted">
            No services have been marked as availed yet.
          </p>
          {buyer && (
            <Link href="/buyer-dashboard/services" className={`${buttonPrimary} mt-5`}>
              Browse services
            </Link>
          )}
        </div>
      )}
      {Boolean(history.data?.availments?.length) && (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
          {history.data?.availments?.map((record) => (
            <li key={record.availmentId} className="p-4 sm:flex sm:items-center sm:justify-between sm:gap-4 sm:p-5">
              <div className="min-w-0">
                <h2 className="truncate text-[15px] font-semibold text-ink">
                  {record.listingTitle}
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  {buyer ? record.listerName : record.buyerName}
                  {" · "}
                  {new Date(record.availedAt).toLocaleDateString("en-AU", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
                {record.alreadyReviewed && (
                  <p className="mt-1 text-xs font-semibold text-jade">Review submitted</p>
                )}
                {record.listingStatus !== "ACTIVE" && (
                  <p className="mt-1 text-xs text-muted">Service is no longer active</p>
                )}
              </div>
              {record.listingStatus === "ACTIVE" && (
                <div className="mt-3 flex flex-wrap items-center gap-2 sm:mt-0 sm:shrink-0">
                  {buyer && !record.alreadyReviewed && (
                    <Link
                      href={`/buyer-dashboard/services/${record.listingId}?review=true`}
                      className={`${smallButton} bg-sky text-white hover:bg-sky-dark`}
                    >
                      Leave a review
                    </Link>
                  )}
                  {!buyer && !record.alreadyReviewed && (
                    <button
                      type="button"
                      disabled={invitation.isPending}
                      onClick={() => invitation.mutate(record)}
                      className={`${smallButton} bg-sky text-white hover:bg-sky-dark`}
                    >
                      {invitation.isPending && invitation.variables?.availmentId === record.availmentId
                        ? "Sending…"
                        : requested.includes(record.availmentId)
                          ? "Send review reminder"
                          : "Request Review"}
                    </button>
                  )}
                  <Link
                    href={
                      buyer
                        ? `/buyer-dashboard/services/${record.listingId}`
                        : `/services/${record.listingId}`
                    }
                    className={`${smallButton} border border-line bg-white text-ink hover:border-ink/25`}
                  >
                    View service
                  </Link>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {history.data && history.data.totalPages > 1 && (
        <nav aria-label="Pagination" className="flex items-center justify-between gap-3">
          <button
            type="button"
            className={`${smallButton} border border-line bg-white text-ink`}
            disabled={!history.data.hasPrevious || history.isFetching}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>
          <span className="text-sm text-muted">
            Page {history.data.currentPage} of {history.data.totalPages}
          </span>
          <button
            type="button"
            className={`${smallButton} border border-line bg-white text-ink`}
            disabled={!history.data.hasNext || history.isFetching}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </nav>
      )}
    </section>
  );
}
