"use client";
import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useVouchRecoveryStore } from "./store/vouchRecoveryStore";
import { useAuthStore } from "./store/authStore";
import { apiFetch } from "@/src/lib/api/client";
import { Mail } from "lucide-react";
import { AuthError, AuthNotice } from "./ui/AuthShell";
import { Button, Label, TextInput, cn, inputBase, inputRest } from "./ui/Primitives";

const linkClass = "font-bold text-accent-dark underline underline-offset-4";

/** Status label colours, so the state reads at a glance. */
const STATUS_TONE: Record<string, string> = {
  PENDING: "bg-accent-tint text-accent-dark",
  APPROVED: "bg-jade-tint text-jade",
  REJECTED: "bg-danger-tint text-danger",
};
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
    <section className="space-y-4 rounded-3xl border border-line bg-white p-5 shadow-[0_24px_60px_-30px_rgba(20,22,42,0.3)] sm:p-6">
      <div>
        <h2 className="text-lg font-extrabold tracking-[-0.02em] text-ink">Vouch appeal</h2>
        <p className="mt-1 text-sm leading-6 text-muted">
          From the second approved withdrawal, an admin must approve your appeal
          before you can sign in or request or receive more vouches. Your account
          email is fixed.
        </p>
      </div>
      {!token && !recovery && !user && (
        <p className="text-sm leading-6 text-muted">
          <Link className={linkClass} href="/auth/vouch-recovery">
            Sign in through vouch recovery
          </Link>{" "}
          or open the private link in your appeal email.
        </p>
      )}
      {q.isPending && (token || recovery || user) && (
        <p role="status" className="text-sm text-muted">Loading appeal…</p>
      )}
      {q.isError && <AuthError>{q.error.message}</AuthError>}
      {q.data && (
        <>
          <div>
            <Label htmlFor="appeal-email">Lister email</Label>
            <TextInput id="appeal-email" type="email" icon={Mail} readOnly value={q.data.email} className="text-muted" />
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[13px] font-bold">
            <span className="rounded-full bg-mist px-3 py-1.5 text-muted">
              Approved withdrawals: {q.data.withdrawalCount}
            </span>
            <span className={cn("rounded-full px-3 py-1.5", STATUS_TONE[q.data.status] ?? "bg-mist text-muted")}>
              {q.data.status.replaceAll("_", " ").toLowerCase().replace(/^./, (c) => c.toUpperCase())}
            </span>
          </div>
          {q.data.moderationReason && (
            <p className="whitespace-pre-wrap rounded-2xl bg-mist px-4 py-3 text-sm leading-6 text-ink">
              <span className="font-bold">Admin reason:</span> {q.data.moderationReason}
            </p>
          )}
          {q.data.status === "PENDING" && (
            <AuthNotice>
              Your appeal is waiting for review. You can return here to check the decision.
            </AuthNotice>
          )}
          {q.data.status === "APPROVED" && (
            <p className="text-sm leading-6 text-muted">
              Your appeal is approved.{" "}
              <Link className={linkClass} href="/auth/vouch-recovery">
                Continue vouch recovery
              </Link>{" "}
              or return to your dashboard.
            </p>
          )}
          {["AWAITING_SUBMISSION", "REJECTED"].includes(q.data.status) && (
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                submit.mutate();
              }}
            >
              <div>
                <Label htmlFor="appeal-reason">
                  Why should your account be allowed to receive vouches again?
                </Label>
                <textarea
                  id="appeal-reason"
                  required
                  maxLength={3000}
                  rows={5}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Explain what happened and what has changed."
                  className={cn(inputBase, inputRest, "min-h-32 resize-y py-3 leading-6")}
                />
                <p className="mt-1.5 text-right text-[13px] tabular-nums text-faint">
                  {reason.length} / 3000
                </p>
              </div>
              <Button
                type="submit"
                fullWidth
                loading={submit.isPending}
                disabled={submit.isPending || !reason.trim()}
              >
                {submit.isPending ? "Submitting" : "Submit appeal"}
              </Button>
            </form>
          )}
        </>
      )}
      {submit.isError && <AuthError>{submit.error.message}</AuthError>}
      {submit.isSuccess && <AuthNotice>Appeal submitted successfully.</AuthNotice>}
    </section>
  );
}
