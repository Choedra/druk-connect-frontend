"use client";

import { useState } from "react";
import { AlertCircle, Inbox } from "lucide-react";

import { useRespondToVouchRequest } from "../hooks/useRespondToVouchRequest";
import { useIncomingVouchRequests } from "../hooks/useIncomingVouchRequests";
import VouchRequestSkeleton from "./VouchRequestSkeleton";
import VouchRequestCard, { type RespondingState } from "./VouchRequestCard";
import { VoucherTermsNotice } from "@/src/features/legal/VoucherTermsNotice";
import { SectionHeader, buttonSecondary } from "@/src/shared/dashboard/PageHeader";
import { showSuccess } from "@/src/shared/ui/toast";

export function IncomingVouchRequests() {
  const {
    data: requests,
    isLoading,
    isError,
    refetch,
  } = useIncomingVouchRequests();

  const { mutate: respondToVouchRequest, error: respondError } = useRespondToVouchRequest();
  const [responding, setResponding] = useState<RespondingState>(null);

  const handleRespond = (requestId: string, accept: boolean) => {
    setResponding({
      requestId,
      action: accept ? "accept" : "decline",
    });

    respondToVouchRequest(
      { requestId, accept },
      {
        onSuccess: () => showSuccess(accept ? "Vouch request accepted." : "Vouch request declined."),
        onSettled: () => setResponding(null),
      },
    );
  };

  if (isLoading) {
    return <VouchRequestSkeleton />;
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-line bg-white px-5 py-8 text-center">
        <AlertCircle className="mx-auto h-7 w-7 text-muted" aria-hidden="true" />
        <h2 className="mt-3 text-sm font-semibold text-ink">
          Unable to load vouch requests
        </h2>
        <p className="mt-1 text-sm text-muted">
          Something went wrong while loading your requests.
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className={`${buttonSecondary} mt-4`}
        >
          Try again
        </button>
      </div>
    );
  }

  if (!requests || requests.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-white px-5 py-8 text-center">
        <Inbox className="mx-auto h-7 w-7 text-muted" aria-hidden="true" />
        <h2 className="mt-3 font-semibold text-ink">No vouch requests yet</h2>
        <p className="mt-1 text-sm text-muted">
          Requests from other community members will appear here.
        </p>
      </div>
    );
  }

  const pendingCount = requests.filter(
    (request) => request.status.trim().toUpperCase() === "PENDING",
  ).length;

  return (
    <>
      <SectionHeader
        title="Incoming requests"
        description={`${pendingCount} pending`}
      />

      {respondError && (
        <p role="alert" className="mb-3 rounded-2xl bg-danger-tint p-4 text-sm text-danger">
          {respondError.message}
        </p>
      )}

      <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
        {requests.map((request) => (
          <li key={request.requestId}>
            <VouchRequestCard
              request={request}
              responding={responding}
              onRespond={handleRespond}
            />
          </li>
        ))}
      </ul>

      {pendingCount > 0 && <VoucherTermsNotice className="mt-3" />}
    </>
  );
}
