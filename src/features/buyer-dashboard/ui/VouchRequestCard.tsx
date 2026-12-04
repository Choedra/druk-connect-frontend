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
  PENDING: "border-accent-line bg-accent-tint text-accent-dark",
  ACCEPTED: "border-pine/15 bg-pine-soft text-pine",
  DECLINED: "border-danger/15 bg-danger-tint text-danger",
};

const actionClass =
  "inline-flex h-11 flex-1 items-center justify-center rounded-full px-5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50 sm:h-10 sm:flex-none";

/** One incoming request: who, when, their message, and Accept/Decline while pending. */
export default function VouchRequestCard({ request, responding, onRespond }: VouchRequestCardProps) {
  const name =
    [request.requesterFirstName, request.requesterLastName].filter(Boolean).join(" ") || "Community member";
  const status = request.status.trim().toUpperCase();
  const isResponding = responding?.requestId === request.requestId;
  const label = status.charAt(0) + status.slice(1).toLowerCase().replace(/_/g, " ");
  const requested = new Date(request.requestedAt);

  return (
    <article className="rounded-3xl border border-line bg-white p-5 sm:p-6">
      <div className="flex items-start gap-3.5">
        <ProfileAvatar name={name} className="h-12 w-12 text-sm" />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-bold text-ink">{name}</h3>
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
          className={`shrink-0 rounded-full border px-3 py-1 text-xs font-bold ${STATUS_STYLES[status] ?? "border-line bg-cream text-muted"}`}
        >
          {label}
        </span>
      </div>

      {request.message?.trim() && (
        <p className="mt-4 break-words rounded-2xl bg-cream px-4 py-3 text-sm leading-6 text-ink">“{request.message.trim()}”</p>
      )}

      {status === "PENDING" && (
        <div className="mt-4 flex gap-2 sm:justify-end">
          <button
            type="button"
            disabled={isResponding}
            onClick={() => onRespond(request.requestId, false)}
            className={`${actionClass} border border-line bg-white text-ink hover:border-accent`}
          >
            {isResponding && responding.action === "decline" ? "Declining…" : "Decline"}
          </button>
          <button
            type="button"
            disabled={isResponding}
            onClick={() => onRespond(request.requestId, true)}
            className={`${actionClass} bg-linear-to-r from-saffron to-ember text-ink shadow-[0_10px_24px_-12px_rgba(255,122,26,0.85)] hover:scale-[1.02] active:scale-[0.97] motion-reduce:transition-none`}
          >
            {isResponding && responding.action === "accept" ? "Accepting…" : "Accept"}
          </button>
        </div>
      )}
    </article>
  );
}
