"use client";

import { VouchAppealForm } from "./VouchAppealForm";
import { useEffect, useState } from "react";
import { ProfileAvatar } from "@/src/features/profile/ProfileAvatar";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useVouchRecoveryStore } from "./store/vouchRecoveryStore";
import { useAuthStore } from "./store/authStore";
import { useLogin } from "./hooks/useLogin";
import { SignInForm } from "./ui/sign-in/SignInForm";
import { Mail, RefreshCw, Search } from "lucide-react";
import { AuthCard, AuthError, AuthNotice, AuthShell } from "./ui/AuthShell";
import { Button, Hint, Label, StepHeading, TextInput } from "./ui/Primitives";
import { searchRecoveryBuyers, requestRecoveryVouch, inviteRecoveryBuyer, getRecoveryVouchCount, getRecoveryRequestCount } from "./api/vouchRecovery";
import { getDashboardRoute } from "@/src/shared/routes/getDashboardRoute";

export default function VouchRecoveryPage() {
  const router = useRouter();
  const { session, expiresAt, pendingBuyerIds, markPending, clear, start, complete } = useVouchRecoveryStore();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [queryInput, setQueryInput] = useState("");
  const query = queryInput.trim();
  const [page, setPage] = useState(1);
  const [email, setEmail] = useState("");
  const login = useLogin();

  useEffect(() => {
    if (!session) return;
    const timer = setTimeout(() => {
      clear();
      setError("Your recovery session has expired. Sign in again to continue.");
    }, Math.max(0, expiresAt - Date.now()));
    return () => clearTimeout(timer);
  }, [session, expiresAt, clear]);

  const vouchCount = useQuery({
    queryKey: ["vouch-recovery-count", session?.vouchRecoveryToken],
    queryFn: ({ signal }) => getRecoveryVouchCount(signal),
    enabled: Boolean(session),
    refetchInterval: session ? 5000 : false,
    retry: false,
  });
  const requestCount = useQuery({
    queryKey: ["vouch-recovery-request-count", session?.vouchRecoveryToken],
    queryFn: ({ signal }) => getRecoveryRequestCount(signal),
    enabled: Boolean(session),
    refetchInterval: session ? 5000 : false,
    retry: false,
  });

  useEffect(() => {
    if (!session || !vouchCount.data?.requirementMet || vouchCount.data.userId !== session.user.id) return;
    complete();
    router.replace("/auth/login");
  }, [session, vouchCount.data, complete, router]);

  const buyers = useQuery({
    queryKey: ["vouch-recovery-buyers", session?.vouchRecoveryToken, query, page],
    queryFn: ({ signal }) => searchRecoveryBuyers(query, page, signal),
    enabled: Boolean(session && query.length >= 2),
    retry: false,
  });
  const request = useMutation({
    mutationFn: requestRecoveryVouch,
    onSuccess: (response, buyerId) => {
      if (response.status === "PENDING") markPending(buyerId);
      setNotice(response.message || "Vouch request sent successfully.");
      void requestCount.refetch();
      void vouchCount.refetch();
    },
    onError: (error: Error) => setError(error.message),
  });
  const invite = useMutation({
    mutationFn: inviteRecoveryBuyer,
    onSuccess: () => {
      setEmail("");
      void requestCount.refetch();
      void vouchCount.refetch();
    },
  });

  const resetFeedback = () => { setError(""); setNotice(""); };

  const active = vouchCount.data?.activeVouches ?? session?.activeVouchCount ?? 0;
  const required = vouchCount.data?.requiredVouches ?? session?.requiredVouchCount ?? 0;
  const remaining = vouchCount.data?.remainingVouches ?? session?.vouchesNeeded ?? 0;
  const percent = required > 0 ? Math.min(100, Math.round((active / required) * 100)) : 0;

  return (
    <AuthShell backHref="/auth/login" backLabel="Back to sign in">
      <StepHeading
        title="Restore your"
        accent="access"
        description="Submit any required appeal, then request vouches if you need more to restore your access."
      />

      {(error || notice) && (
        <div className="mb-4 space-y-2">
          {error && <AuthError>{error}</AuthError>}
          {notice && <AuthNotice>{notice}</AuthNotice>}
        </div>
      )}

      {!session ? (
        <AuthCard>
          <p className="mb-5 text-sm leading-6 text-muted">
            Sign in to verify your account and start a temporary recovery session. If you refresh this page, sign in again.
          </p>
          <SignInForm isLoading={login.isPending} onSubmit={(data) => {
            resetFeedback();
            login.mutate({ identifier: data.email, password: data.password }, {
              onSuccess: (response) => {
                if (response.loginStatus === "VOUCH_REQUIRED") {
                  useAuthStore.getState().clearSession();
                  start(response);
                } else if (response.loginStatus === "AUTHENTICATED" && response.tokens?.accessToken && response.tokens?.refreshToken) {
                  clear();
                  useAuthStore.getState().setSession(response.tokens);
                  router.push(getDashboardRoute(response.tokens.user));
                } else {
                  useAuthStore.getState().clearSession();
                  setError("Unable to sign in: invalid login response.");
                }
              },
              onError: (error) => setError(error.message),
            });
          }} />
        </AuthCard>
      ) : (
        <div className="space-y-4">
          <VouchAppealForm compact />

          <AuthCard>
            <section aria-labelledby="progress-title">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 id="progress-title" className="text-lg font-extrabold tracking-[-0.02em] text-ink">Your vouch progress</h2>
                  <p className="mt-0.5 text-sm text-muted">Updates every five seconds.</p>
                </div>
                <button
                  type="button"
                  onClick={() => { void vouchCount.refetch(); void requestCount.refetch(); }}
                  aria-label="Refresh progress"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line text-muted transition hover:border-accent hover:text-ink"
                >
                  <RefreshCw className={`h-4.5 w-4.5 ${vouchCount.isFetching || requestCount.isFetching ? "animate-spin motion-reduce:animate-none" : ""}`} aria-hidden="true" />
                </button>
              </div>

              <p className="mt-4 text-[2rem] font-extrabold leading-none tracking-[-0.04em] text-ink">
                {active}
                <span className="text-lg font-bold text-faint"> / {required} vouches</span>
              </p>
              <div
                role="progressbar"
                aria-label="Active vouches"
                aria-valuemin={0}
                aria-valuemax={required}
                aria-valuenow={active}
                className="mt-3 h-2.5 overflow-hidden rounded-full bg-mist"
              >
                <div className="h-full rounded-full bg-linear-to-r from-saffron to-ember transition-[width] duration-500" style={{ width: `${percent}%` }} />
              </div>

              <p className="mt-3 text-sm leading-6 text-muted">
                {vouchCount.data?.appealRequired
                  ? "Appeal approval is required before full access can be restored."
                  : `You need ${remaining} more to restore full access.`}
                {requestCount.data && ` Pending requests: ${requestCount.data.pendingRequestCount}.`}
              </p>

              {vouchCount.data?.appealRequired && (
                <div className="mt-3">
                  <AuthError>Your login is restricted until an admin approves your vouch appeal, regardless of your remaining active vouches. Submit the appeal above.</AuthError>
                </div>
              )}
              {(vouchCount.isPending || requestCount.isPending) && <p role="status" className="mt-2 text-sm text-muted">Checking your progress…</p>}
              {vouchCount.error && <p role="alert" className="mt-2 text-sm text-danger">{vouchCount.error.message}</p>}
              {requestCount.error && <p role="alert" className="mt-2 text-sm text-danger">{requestCount.error.message}</p>}
              <p className="mt-3 text-[13px] leading-5 text-faint">
                Once any required appeal is approved and you have enough active vouches, we’ll take you to sign in.
              </p>
            </section>
          </AuthCard>

          {vouchCount.data && !vouchCount.data.appealRequired && (
            <>
              <AuthCard>
                <section aria-labelledby="search-title">
                  <h2 id="search-title" className="text-lg font-extrabold tracking-[-0.02em] text-ink">Find a registered Buyer</h2>
                  <div className="mt-4">
                    <Label htmlFor="buyer-search">Name, email or phone</Label>
                    <TextInput id="buyer-search" type="search" icon={Search} value={queryInput} onChange={(event) => {
                      setQueryInput(event.target.value);
                      setPage(1);
                    }} placeholder="Start typing a name…" />
                    {query.length < 2 && <Hint>Type at least two characters. Results appear as you type.</Hint>}
                    {query.length >= 2 && buyers.isFetching && <p role="status" className="mt-1.5 text-[13px] text-faint">Searching members…</p>}
                  </div>

                  {query.length >= 2 && buyers.error && <p role="alert" className="mt-3 text-sm text-danger">{buyers.error.message}</p>}
                  {query.length >= 2 && !buyers.isFetching && buyers.data?.buyers?.length === 0 && (
                    <p className="mt-4 text-sm text-muted">No registered Buyers found. Try another search or invite someone below.</p>
                  )}

                  {query.length >= 2 && (buyers.data?.buyers?.length ?? 0) > 0 && (
                    <ul className="mt-4 divide-y divide-line">
                      {buyers.data!.buyers.map((buyer) => {
                        const pending = buyer.requestPending || pendingBuyerIds.includes(buyer.userId);
                        // Buyers who can't be asked get a status label instead of a dead button.
                        const status = buyer.withdrawnBefore ? "Withdrawn before" : buyer.alreadyVouched ? "Vouched" : pending ? "Pending" : "";
                        return (
                          <li key={buyer.userId} className="flex items-center gap-3 py-3">
                            <div className="flex min-w-0 flex-1 items-center gap-3">
                              <ProfileAvatar name={`${buyer.firstName} ${buyer.lastName}`} imageUrl={buyer.profileImageUrl} tone="warm" className="h-10 w-10 text-sm" />
                              <div className="min-w-0">
                                <p className="truncate font-bold text-ink">{buyer.firstName} {buyer.lastName}</p>
                                <p className="truncate text-[13px] text-muted">{buyer.email || "Email private"}</p>
                              </div>
                            </div>
                            {status ? (
                              <span className="shrink-0 rounded-full bg-mist px-3 py-1.5 text-[13px] font-bold text-muted">{status}</span>
                            ) : (
                              <Button
                                className="h-10 shrink-0 px-4 text-sm"
                                disabled={request.isPending}
                                loading={request.isPending && request.variables === buyer.userId}
                                onClick={() => { resetFeedback(); request.mutate(buyer.userId); }}
                              >
                                {request.isPending && request.variables === buyer.userId ? "Sending" : "Request vouch"}
                              </Button>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  {query.length >= 2 && buyers.data?.currentPage !== undefined && (buyers.data?.totalPages ?? 0) > 1 && (
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <Button variant="secondary" className="h-10 px-4 text-sm" disabled={!buyers.data.hasPrevious || buyers.isFetching} onClick={() => setPage(page - 1)}>Previous</Button>
                      <span className="text-sm text-muted">Page {buyers.data.currentPage} of {buyers.data.totalPages}</span>
                      <Button variant="secondary" className="h-10 px-4 text-sm" disabled={!buyers.data.hasNext || buyers.isFetching} onClick={() => setPage(page + 1)}>Next</Button>
                    </div>
                  )}
                </section>
              </AuthCard>

              <AuthCard>
                <section aria-labelledby="invite-title">
                  <h2 id="invite-title" className="text-lg font-extrabold tracking-[-0.02em] text-ink">Invite someone by email</h2>
                  <form className="mt-4 space-y-4" onSubmit={(event) => { event.preventDefault(); resetFeedback(); invite.mutate(email.trim()); }}>
                    <div>
                      <Label htmlFor="invite-email">Email</Label>
                      <TextInput id="invite-email" type="email" inputMode="email" icon={Mail} autoCapitalize="none" spellCheck={false} required placeholder="friend@example.com" value={email} disabled={invite.isPending} onChange={(event) => { setEmail(event.target.value); invite.reset(); }} />
                    </div>
                    {invite.isSuccess && <AuthNotice>{invite.data.message || "Invitation sent successfully."} Sent to {invite.variables}.</AuthNotice>}
                    {invite.isError && <AuthError>{invite.error.message || "Unable to send invitation. Please try again."}</AuthError>}
                    <Button type="submit" fullWidth loading={invite.isPending} disabled={!email.trim()}>{invite.isPending ? "Sending invitation…" : "Send invitation"}</Button>
                  </form>
                </section>
              </AuthCard>
            </>
          )}

          <div className="text-center">
            <Button variant="quiet" onClick={() => { clear(); resetFeedback(); }}>End recovery session</Button>
          </div>
        </div>
      )}
    </AuthShell>
  );
}
