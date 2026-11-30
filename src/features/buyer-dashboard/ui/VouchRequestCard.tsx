"use client";

import { ProfileAvatar } from "@/src/features/profile/ProfileAvatar";
import type { IncomingVouchRequest } from "../types/vouchRequest";

export type RespondingState = {
  requestId: string;
  action: "accept" | "decline";
} | null;

type VouchRequestCardProps = {
  request: IncomingVouchRequest;
  responding: RespondingState;
  onRespond: (requestId: string, accept: boolean) => void;
};

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700",
  ACCEPTED: "bg-pine-soft text-pine",
  DECLINED: "bg-danger-tint text-danger",
};

const actionClass =
  "inline-flex h-11 flex-1 items-center justify-center rounded-full px-5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 sm:h-10 sm:flex-none";

/** One incoming request: who, when, their message, and Accept/Decline while pending. */
export default function VouchRequestCard({ request, responding, onRespond }: VouchRequestCardProps) {
  const name =
    [request.requesterFirstName, request.requesterLastName].filter(Boolean).join(" ") || "Community member";
  const status = request.status.trim().toUpperCase();
  const isResponding = responding?.requestId === request.requestId;
  const label = status.charAt(0) + status.slice(1).toLowerCase().replace(/_/g, " ");
  const requested = new Date(request.requestedAt);

  return (
    <article className="p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <ProfileAvatar name={name} className="h-10 w-10 text-sm" />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[15px] font-semibold text-ink">{name}</h3>
          <p className="mt-0.5 text-xs text-muted">
            {Number.isNaN(requested.getTime())
              ? "Unknown date"
              : `Requested ${requested.toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" })}`}
          </p>
          {request.requesterEmail && (
            <p className="truncate text-xs text-muted">{request.requesterEmail}</p>
          )}
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[status] ?? "bg-background text-muted"}`}
        >
          {label}
        </span>
      </div>

      {request.message?.trim() && (
        <p className="mt-3 break-words text-sm leading-6 text-ink">“{request.message.trim()}”</p>
      )}

      {status === "PENDING" && (
        <div className="mt-3 flex gap-2 sm:justify-end">
          <button
            type="button"
            disabled={isResponding}
            onClick={() => onRespond(request.requestId, false)}
            className={`${actionClass} border border-line bg-white text-ink hover:border-ink/25`}
          >
            {isResponding && responding.action === "decline" ? "Declining…" : "Decline"}
          </button>
          <button
            type="button"
            disabled={isResponding}
            onClick={() => onRespond(request.requestId, true)}
            className={`${actionClass} bg-sky text-white hover:bg-sky-dark`}
          >
            {isResponding && responding.action === "accept" ? "Accepting…" : "Accept"}
          </button>
        </div>
      )}
    </article>
  );
}
