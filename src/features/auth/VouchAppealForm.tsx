"use client";
import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useVouchRecoveryStore } from "./store/vouchRecoveryStore";
import { useAuthStore } from "./store/authStore";
import { apiFetch } from "@/src/lib/api/client";
type Appeal = {
  id: string | null;
  email: string;
  status: string;
  withdrawalCount: number;
  appealReason: string | null;
  moderationReason: string | null;
};
export function VouchAppealForm({
  token,
  compact = false,
}: {
  token?: string;
  compact?: boolean;
}) {
  const recovery = useVouchRecoveryStore((s) => s.session);
  const user = useAuthStore((s) => s.user);
  const [reason, setReason] = useState("");
  async function call(method = "GET"): Promise<Appeal> {
    const endpoint = token
      ? `/api/v1/public/vouch-appeal?token=${encodeURIComponent(token)}`
      : recovery
        ? "/api/v1/vouch-recovery/appeal"
        : "/api/v1/vouch-appeals/me";
    const options: RequestInit = {
      method,
      cache: "no-store",
      ...(method === "POST" ? { body: JSON.stringify({ reason }) } : {}),
      headers: {
        "Content-Type": "application/json",
        ...(recovery && !token
          ? { Authorization: `Bearer ${recovery.vouchRecoveryToken}` }
          : {}),
      },
    };
    const r =
      token || recovery
        ? await fetch(
            `${process.env.NEXT_PUBLIC_BACKEND_URL}${endpoint}`,
            options,
          )
        : await apiFetch(endpoint, options);
    const data = await r.json();
    if (!r.ok) throw new Error(data.message || "Unable to load appeal");
    return data;
  }
  const q = useQuery({
    queryKey: ["my-vouch-appeal", token, recovery?.user.id, user?.id],
    queryFn: () => call(),
    enabled: !!(token || recovery || user),
    retry: false,
    refetchInterval: 30000,
  });
  const submit = useMutation({
    mutationFn: () => call("POST"),
    onSuccess: () => {
      setReason("");
      void q.refetch();
    },
  });
  // Signed-in dashboard: the card only matters when an appeal is actually needed,
  // so it also stays hidden if the status can't be loaded (no raw server errors).
  const onDashboard = compact && !token && !recovery;
  if (
    compact &&
    (!q.data ||
      q.data.status === "NOT_REQUIRED" ||
      q.data.status === "APPROVED") &&
    (!q.isError || onDashboard)
  )
    return null;
  return (
    <section className="space-y-4 rounded-xl border border-line bg-surface p-5">
      <h2 className="text-xl font-semibold">Vouch appeal</h2>
      <p className="text-sm text-muted">
        From the second approved withdrawal, an admin must approve your appeal
        before you can sign in or request or receive more vouches. Your account email is
        fixed.
      </p>
      {!token && !recovery && !user && (
        <p>
          <Link className="underline" href="/auth/vouch-recovery">
            Sign in through vouch recovery
          </Link>{" "}
          or open the private link in your appeal email.
        </p>
      )}
      {q.isPending && (token || recovery || user) && <p>Loading appeal…</p>}
      {q.isError && (
        <p role="alert" className="text-danger">
          {q.error.message}
        </p>
      )}
      {q.data && (
        <>
          <label className="grid gap-1 text-sm">
            Lister email
            <input
              type="email"
              readOnly
              value={q.data.email}
              className="rounded-lg border border-line bg-background p-3"
            />
          </label>
          <p className="text-sm">
            Approved withdrawals: <strong>{q.data.withdrawalCount}</strong> ·
            Status: <strong>{q.data.status.replaceAll("_", " ")}</strong>
          </p>
          {q.data.moderationReason && (
            <p className="whitespace-pre-wrap text-sm">
              Admin reason: {q.data.moderationReason}
            </p>
          )}
          {q.data.status === "PENDING" && (
            <p role="status">
              Your appeal is waiting for review. You can return here to check
              the decision.
            </p>
          )}
          {q.data.status === "APPROVED" && (
            <p className="text-sm">
              Your appeal is approved.{" "}
              <Link className="underline" href="/auth/vouch-recovery">
                Continue vouch recovery
              </Link>{" "}
              or return to your dashboard.
            </p>
          )}
          {["AWAITING_SUBMISSION", "REJECTED"].includes(q.data.status) && (
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                submit.mutate();
              }}
            >
              <label className="grid gap-1 text-sm">
                Why should your account be allowed to receive vouches again?
                <textarea
                  required
                  maxLength={3000}
                  rows={5}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="rounded-lg border border-line p-3"
                />
              </label>
              <button
                disabled={submit.isPending || !reason.trim()}
                className="rounded-lg bg-brand px-4 py-2 font-semibold text-white disabled:opacity-50"
              >
                {submit.isPending ? "Submitting…" : "Submit appeal"}
              </button>
            </form>
          )}
        </>
      )}
      {submit.isError && (
        <p role="alert" className="text-danger">
          {submit.error.message}
        </p>
      )}
      {submit.isSuccess && <p role="status">Appeal submitted successfully.</p>}
    </section>
  );
}
