"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/src/lib/api/client";
import { useAuthStore } from "@/src/features/auth/store/authStore";
import { PageHeader } from "@/src/shared/dashboard/PageHeader";
import { ReporterHistoryPanel } from "./ui/ReporterHistoryPanel";
import { ListerWithdrawalHistoryPanel } from "./ui/ListerWithdrawalHistoryPanel";
import { AdminFeedbackScreenshot } from "./ui/AdminFeedbackScreenshot";
export type CaseKind =
  | "withdrawals"
  | "scam-reports"
  | "scam-appeals"
  | "vouch-appeals"
  | "feedback";
type CaseRow = {
  id: string;
  kind: CaseKind;
  status: string;
  submittedAt: string;
  moderatedAt: string | null;
  person: string | null;
  email: string | null;
  personId: string | null;
  lister: string | null;
  listerId: string | null;
  reason: string | null;
  details: string | null;
  decisionReason: string | null;
  moderator: string | null;
  listingId: string | null;
  listingTitle: string | null;
  sourceReportId: string | null;
  photoUrl: string | null;
};
type CasePage = {
  rows: CaseRow[];
  total: number;
  page: number;
  size: number;
  totalPages: number;
  totals: Record<string, number>;
};
const labels: Record<CaseKind, string> = {
  withdrawals: "Withdrawn vouches",
  "scam-reports": "Scam reports",
  "scam-appeals": "Scam appeals",
  "vouch-appeals": "Vouch appeals",
  feedback: "Feedback",
};
const control =
  "rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink disabled:opacity-50";
const date = (v: string | null) => (v ? new Date(v).toLocaleString() : "—");
async function read<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let message = "Unable to complete this request";
    try {
      message = (await response.json()).message || message;
    } catch {}
    throw new Error(message);
  }
  return response.json();
}
export default function AdminCaseTable({ kind }: { kind: CaseKind }) {
  const admin = useAuthStore((s) => s.user?.id);
  const [status, setStatus] = useState("ALL");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");
  const params = new URLSearchParams({
    status,
    page: String(page),
    size: "20",
    ...(from ? { from } : {}),
    ...(to ? { to } : {}),
  });
  const cases = useQuery({
    queryKey: ["admin-cases", admin, kind, status, from, to, page],
    queryFn: async ({ signal }) =>
      read<CasePage>(
        await apiFetch(`/api/v1/admin/cases/${kind}?${params}`, { signal }),
      ),
    enabled: !!admin,
  });
  const selectedRow = cases.data?.rows.find((row) => row.id === selectedId);
  const statuses =
    kind === "feedback"
      ? ["NEW", "IN_PROGRESS", "RESOLVED"]
      : kind === "vouch-appeals"
        ? ["AWAITING_SUBMISSION", "PENDING", "APPROVED", "REJECTED"]
        : ["PENDING", "APPROVED", "REJECTED"];
  async function download(format: "csv" | "xlsx") {
    setExporting(true);
    setExportError("");
    try {
      const response = await apiFetch(
        `/api/v1/admin/cases/${kind}/export?${params}&format=${format}`,
      );
      if (!response.ok) {
        await read(response);
        return;
      }
      const url = URL.createObjectURL(await response.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = `${kind}-${from || "all"}-${to || "today"}.${format}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      setExportError(e instanceof Error ? e.message : "Export failed");
    } finally {
      setExporting(false);
    }
  }
  return (
    <section className="space-y-5">
      <PageHeader
        title={labels[kind]}
        description="Review current submissions and past decisions. Open a record to review linked history, evidence, and actions."
      />
      <div className="flex flex-wrap gap-2">
        {Object.entries(cases.data?.totals ?? {}).map(([s, n]) => (
          <button
            key={s}
            type="button"
            className={`${control} ${status === s ? "border-brand bg-brand-tint" : ""}`}
            onClick={() => {
              setStatus(s);
              setPage(1);
            }}
          >
            {s.replaceAll("_", " ")} <strong>{n}</strong>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-line bg-surface p-4">
        <label className="grid gap-1 text-xs">
          Status
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className={control}
          >
            <option value="ALL">All statuses / history</option>
            {statuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-xs">
          From (UTC)
          <input
            type="date"
            value={from}
            onChange={(e) => {
              setFrom(e.target.value);
              setPage(1);
            }}
            className={control}
          />
        </label>
        <label className="grid gap-1 text-xs">
          To (UTC)
          <input
            type="date"
            value={to}
            min={from}
            onChange={(e) => {
              setTo(e.target.value);
              setPage(1);
            }}
            className={control}
          />
        </label>
        <button
          type="button"
          className={control}
          onClick={() => void cases.refetch()}
        >
          Refresh
        </button>
        <div className="ml-auto flex gap-2">
          <button
            type="button"
            disabled={exporting}
            className={control}
            onClick={() => void download("csv")}
          >
            Export CSV
          </button>
          <button
            type="button"
            disabled={exporting}
            className={control}
            onClick={() => void download("xlsx")}
          >
            {exporting ? "Preparing…" : "Export Excel + photos"}
          </button>
        </div>
      </div>
      <p className="text-xs text-muted">
        Exports include all matching records across pages (up to 10,000). Dates
        filter the submission/creation date. Existing decisions remain available
        under All statuses.
      </p>
      {notice && <p role="status" className="rounded-lg bg-brand-tint p-3 text-sm text-brand">{notice}</p>}
      {exportError && (
        <p role="alert" className="text-danger">
          {exportError}
        </p>
      )}
      {cases.isPending && <p role="status">Loading records…</p>}
      {cases.isError && (
        <p role="alert" className="text-danger">
          {cases.error.message}{" "}
          <button className="underline" onClick={() => void cases.refetch()}>
            Retry
          </button>
        </p>
      )}
      {cases.data && (
        <>
          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">
                {labels[kind]} including historical decisions
              </caption>
              <thead className="bg-canvas text-xs text-muted">
                <tr>
                  {[
                    "Reference / date",
                    "Submitted by",
                    "Lister / service",
                    "Status",
                    "Decision",
                    "Details",
                  ].map((h) => (
                    <th key={h} scope="col" className="px-4 py-3">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line bg-surface">
                {cases.data.rows.map((r) => (
                    <tr key={r.id}>
                      <td className="px-4 py-4">
                        <span className="font-mono text-xs" title={r.id}>
                          {r.id.slice(0, 8)}
                        </span>
                        <p className="mt-1 text-xs text-muted">
                          {date(r.submittedAt)}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        {r.person || "Unknown member"}
                        <p className="text-xs text-muted">{r.email}</p>
                      </td>
                      <td className="px-4 py-4">
                        {r.lister || "—"}
                        <p className="text-xs text-muted">{r.listingTitle}</p>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-2 py-1 text-xs font-semibold ${r.status === "APPROVED" || r.status === "RESOLVED" ? "bg-green-100 text-green-800" : r.status === "REJECTED" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"}`}
                        >
                          {r.status.replaceAll("_", " ")}
                        </span>
                      </td>
                      <td className="max-w-64 px-4 py-4">
                        <p className="line-clamp-2">
                          {r.decisionReason || "No decision yet"}
                        </p>
                        <p className="mt-1 text-xs text-muted">{r.moderator}</p>
                      </td>
                      <td className="px-4 py-4">
                        <button
                          className={control}
                          type="button"
                          aria-haspopup="dialog"
                          onClick={() => setSelectedId(r.id)}
                        >
                          View / review
                        </button>
                      </td>
                    </tr>

                ))}
                {cases.data.rows.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-10 text-center text-muted">
                      No records match these filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <nav
            aria-label="Case pages"
            className="flex items-center justify-between gap-3 text-sm"
          >
            <span>
              {cases.data.total} records · Page {page} of{" "}
              {Math.max(1, cases.data.totalPages)}
            </span>
            <div className="flex gap-2">
              <button
                className={control}
                disabled={page <= 1 || cases.isFetching}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </button>
              <button
                className={control}
                disabled={page >= cases.data.totalPages || cases.isFetching}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          </nav>
        </>
      )}
      {selectedRow && (
        <CaseDetailsDialog row={selectedRow} onClose={() => setSelectedId(null)} onSaved={() => { setSelectedId(null); setNotice("Saved successfully. This record remains available under All statuses / history."); }} />
      )}
    </section>
  );
}
function CaseDetailsDialog({ row, onClose, onSaved }: { row: CaseRow; onClose: () => void; onSaved: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, []);
  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="admin-case-dialog-title"
      aria-describedby="admin-case-dialog-description"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-5xl overflow-hidden rounded-2xl border border-line bg-surface p-0 text-ink shadow-2xl backdrop:bg-black/50"
    >
      <div className="flex max-h-[90dvh] flex-col">
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 id="admin-case-dialog-title" className="text-lg font-semibold">{labels[row.kind]} · View / review</h2>
            <p id="admin-case-dialog-description" className="mt-1 break-all text-xs text-muted">Reference: {row.id} · {row.status.replaceAll("_", " ")}</p>
          </div>
          <button type="button" autoFocus aria-label="Close details" onClick={onClose} className="shrink-0 rounded-lg p-2 text-muted hover:bg-canvas focus-visible:outline-2 focus-visible:outline-brand"><X className="h-5 w-5" aria-hidden="true" /></button>
        </header>
        <div className="min-h-0 overflow-y-auto overscroll-contain p-5 sm:p-6">
          <CaseDetails key={row.id} row={row} onSaved={onSaved} />
        </div>
      </div>
    </dialog>
  );
}
function CaseDetails({ row: r, onSaved }: { row: CaseRow; onSaved: () => void }) {
  const client = useQueryClient();
  const [reason, setReason] = useState("");
  const [nextStatus, setNextStatus] = useState(
    r.status === "NEW" ? "IN_PROGRESS" : "RESOLVED",
  );
  const [history, setHistory] = useState(false);
  const [service, setService] = useState(false);
  const decision = useMutation({
    mutationFn: async (action: string) => {
      let endpoint = "",
        method = "POST",
        body: object = { action, reason: reason.trim() };
      if (r.kind === "feedback") {
        endpoint = `/api/v1/admin/feedback/${r.id}/status`;
        method = "PATCH";
        body = { status: nextStatus, reason: reason.trim() };
      } else if (r.kind === "withdrawals")
        endpoint = `/api/v1/vouch-requests/${r.id}/moderate`;
      else if (r.kind === "vouch-appeals")
        endpoint = `/api/v1/admin/vouch-appeals/${r.id}/moderate`;
      else
        endpoint = `/api/v1/admin/lister-scam/${r.kind === "scam-reports" ? "reports" : "appeals"}/${r.id}/moderate`;
      return read(
        await apiFetch(endpoint, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }),
      );
    },
    onSuccess: () => {
      setReason("");
      onSaved();
      void client.invalidateQueries({ queryKey: ["admin-cases"] });
      void client.invalidateQueries({ queryKey: ["feedback-history", r.id] });
      void client.invalidateQueries({
        queryKey: ["vouch-appeal-history", r.id],
      });
      void client.invalidateQueries({ queryKey: ["admin-dashboard"] });
      void client.invalidateQueries({ queryKey: ["admin-withdrawal-history"] });
      void client.invalidateQueries({ queryKey: ["admin", "scam-reports"] });
    },
  });
  const feedbackHistory = useQuery({
    queryKey: ["feedback-history", r.id],
    queryFn: async () =>
      read<
        Array<{
          previousStatus: string;
          status: string;
          reason: string;
          changedAt: string;
          admin: string;
        }>
      >(await apiFetch(`/api/v1/admin/cases/feedback/${r.id}/history`)),
    enabled: r.kind === "feedback",
  });
  const vouchHistory = useQuery({
    queryKey: ["vouch-appeal-history", r.id],
    queryFn: async () =>
      read<
        Array<{
          status: string;
          appealReason: string;
          reason: string;
          changedAt: string;
          admin: string;
        }>
      >(await apiFetch(`/api/v1/admin/cases/vouch-appeals/${r.id}/history`)),
    enabled: r.kind === "vouch-appeals",
  });
  const pending = r.kind === "feedback" || r.status === "PENDING";
  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <h3 className="font-semibold">Submission</h3>
          <p className="mt-2 whitespace-pre-wrap break-words">
            {r.reason || "No appeal submitted yet"}
          </p>
          <p className="mt-3 whitespace-pre-wrap text-sm text-muted">
            {r.details}
          </p>
          <p className="mt-3 break-all text-xs text-muted">
            Full reference: {r.id}
          </p>
        </div>
        <div>
          <h3 className="font-semibold">Decision history</h3>
          <p className="mt-2 whitespace-pre-wrap">
            {r.decisionReason || "Awaiting review"}
          </p>
          <p className="mt-2 text-xs text-muted">
            Reviewed {date(r.moderatedAt)}{" "}
            {r.moderator ? `by ${r.moderator}` : ""}
          </p>
          {r.sourceReportId && (
            <p className="mt-2 break-all text-xs">
              Source report: {r.sourceReportId}
            </p>
          )}
        </div>
      </div>
      {r.kind === "feedback" && r.photoUrl && (
        <AdminFeedbackScreenshot feedbackId={r.id} />
      )}
      {r.listingId && (
        <div>
          <button className={control} onClick={() => setService((s) => !s)}>
            {service ? "Hide" : "View whole"} service: {r.listingTitle}
          </button>
          {service && <ServiceDetails id={r.listingId} />}
        </div>
      )}
      {r.kind === "scam-reports" && r.personId && (
        <>
          <button className={control} onClick={() => setHistory((h) => !h)}>
            Reporter history and report counts
          </button>
          {history && (
            <ReporterHistoryPanel
              reporterId={r.personId}
              currentReportId={r.id}
              onClose={() => setHistory(false)}
            />
          )}
        </>
      )}
      {(r.kind === "withdrawals" || r.kind === "vouch-appeals") &&
        r.listerId && (
          <>
            <button className={control} onClick={() => setHistory((h) => !h)}>
              Lister withdrawal history and counts
            </button>
            {history && (
              <ListerWithdrawalHistoryPanel
                listerId={r.listerId}
                currentRequestId={r.kind === "withdrawals" ? r.id : ""}
                onClose={() => setHistory(false)}
              />
            )}
          </>
        )}
      {r.kind === "feedback" && (
        <div className="space-y-2">
          {feedbackHistory.isPending && <p>Loading updates…</p>}
          {feedbackHistory.isError && (
            <p role="alert">{feedbackHistory.error.message}</p>
          )}
          {feedbackHistory.data?.map((h, i) => (
            <div key={i} className="border-l-2 border-brand pl-3 text-sm">
              <p>
                {h.previousStatus} → {h.status} · {date(h.changedAt)} ·{" "}
                {h.admin}
              </p>
              <p className="whitespace-pre-wrap text-muted">{h.reason}</p>
            </div>
          ))}
        </div>
      )}
      {r.kind === "vouch-appeals" && (
        <div className="space-y-2">
          {vouchHistory.data?.map((h, i) => (
            <div key={i} className="border-l-2 border-brand pl-3 text-sm">
              <p>
                {h.status} · {date(h.changedAt)} · {h.admin}
              </p>
              <p className="whitespace-pre-wrap">Appeal: {h.appealReason}</p>
              <p className="whitespace-pre-wrap text-muted">
                Decision: {h.reason}
              </p>
            </div>
          ))}
        </div>
      )}
      {pending && (
        <form
          className="max-w-2xl space-y-3 border-t border-line pt-4"
          onSubmit={(e) => {
            e.preventDefault();
            decision.mutate("APPROVE");
          }}
        >
          <h3 className="font-semibold">
            {r.kind === "feedback"
              ? "Update feedback status"
              : "Moderate submission"}
          </h3>
          {r.kind === "feedback" && (
            <label className="grid gap-1 text-sm">
              New status
              <select
                className={control}
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
              >
                {["NEW", "IN_PROGRESS", "RESOLVED"]
                  .filter((s) => s !== r.status)
                  .map((s) => (
                    <option key={s}>{s}</option>
                  ))}
              </select>
            </label>
          )}
          <label className="grid gap-1 text-sm">
            Reason (included in notifications when contact details are available)
            <textarea
              required
              minLength={1}
              maxLength={
                r.kind === "withdrawals"
                  ? 500
                  : r.kind === "feedback"
                    ? 2000
                    : 1000
              }
              rows={3}
              className={control}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain your decision clearly…"
            />
          </label>
          <div className="flex gap-2">
            <button
              className={control}
              disabled={decision.isPending || !reason.trim()}
              type="submit"
            >
              {decision.isPending
                ? "Saving…"
                : r.kind === "feedback"
                  ? "Submit status update"
                  : "Approve"}
            </button>
            {r.kind !== "feedback" && (
              <button
                type="button"
                className={`${control} text-danger`}
                disabled={decision.isPending || !reason.trim()}
                onClick={() => decision.mutate("REJECT")}
              >
                Reject
              </button>
            )}
          </div>
          {decision.isError && (
            <p role="alert" className="text-danger">
              {decision.error.message}
            </p>
          )}
          {decision.isSuccess && (
            <p role="status" className="text-brand">
              Saved successfully. This record remains available in history.
            </p>
          )}
        </form>
      )}
    </div>
  );
}
function ServiceDetails({ id }: { id: string }) {
  const result = useQuery({
    queryKey: ["admin-case-service", id],
    queryFn: async () =>
      read<Record<string, unknown>>(
        await apiFetch(`/api/v1/admin/cases/service/${id}`),
      ),
  });
  return (
    <div className="mt-3 rounded-lg border border-line bg-surface p-4">
      {result.isPending && <p>Loading service…</p>}
      {result.isError && <p role="alert">{result.error.message}</p>}
      {result.data && (
        <dl className="grid gap-4 sm:grid-cols-2">
          {Object.entries(result.data)
            .filter(([k]) => k !== "images")
            .map(([k, v]) => (
              <div
                key={k}
                className={k === "description" ? "sm:col-span-2" : ""}
              >
                <dt className="text-xs font-semibold capitalize text-muted">
                  {k}
                </dt>
                <dd className="mt-1 whitespace-pre-wrap break-words text-sm">
                  {Array.isArray(v) ? v.join(", ") : String(v ?? "—")}
                </dd>
              </div>
            ))}
          {Array.isArray(result.data.images) && (
            <div className="flex flex-wrap gap-3 sm:col-span-2">
              {(result.data.images as string[]).map((src) => (
                <Image
                  width={320}
                  height={160}
                  unoptimized
                  key={src}
                  src={`${process.env.NEXT_PUBLIC_BACKEND_URL}${src}`}
                  alt="Service photo"
                  className="h-40 max-w-full rounded object-contain"
                />
              ))}
            </div>
          )}
        </dl>
      )}
    </div>
  );
}
