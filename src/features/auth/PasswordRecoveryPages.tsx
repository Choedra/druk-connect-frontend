"use client";

import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { requestPasswordReset, resetPassword } from "./api/passwordReset";
import { useAuthStore } from "./store/authStore";
import { useVouchRecoveryStore } from "./store/vouchRecoveryStore";
import { SignInBrandPanel } from "./ui/sign-in/SignInBrandPanel";
import { Button, Label, TextInput, StepHeading } from "./ui/Primitives";

function RecoveryShell({ children }: { children: ReactNode }) {
  return <main className="min-h-screen bg-background text-ink lg:flex">
    <SignInBrandPanel />
    <section className="flex min-h-screen min-w-0 flex-1 flex-col lg:ml-[41%]">
      <div className="flex flex-1 items-center justify-center px-6 py-12 sm:px-10"><div className="w-full max-w-110">
        <Link href="/" className="mb-8 inline-block text-lg font-extrabold text-ink">Bhutanese Marketplace</Link>
        {children}
        <Link href="/auth/login" className="mt-7 inline-block text-sm font-semibold text-brand underline">Back to sign in</Link>
      </div></div>
    </section>
  </main>;
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [resendAt, setResendAt] = useState(0);
  const [notice, setNotice] = useState("");
  const request = useMutation({ mutationFn: () => requestPasswordReset(email.trim().toLowerCase()),
    onSuccess: () => { setResendAt(Date.now()+60000); setNotice(""); } });
  function submit(event: FormEvent) {
    event.preventDefault();
    if (Date.now()<resendAt) { setNotice("Please wait one minute before requesting another link."); return; }
    setNotice(""); request.mutate();
  }
  return <RecoveryShell>
    <StepHeading title="Forgot your password?" description="Enter your account email and we’ll send you a link to choose a new password." />
    <form onSubmit={submit} className="mt-7 space-y-5">
      <div><Label htmlFor="reset-email">Email address</Label><TextInput id="reset-email" name="email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={event => { setEmail(event.target.value); request.reset(); setNotice(""); }} placeholder="you@example.com" disabled={request.isPending} /></div>
      {request.isSuccess && <p role="status" className="rounded-lg bg-brand-tint p-4 text-sm leading-6 text-brand">{request.data.message} The link expires in 15 minutes. Only the newest link will work.</p>}
      {notice && <p role="status" className="text-sm text-muted">{notice}</p>}
      {request.isError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{request.error.message}</p>}
      <Button type="submit" fullWidth loading={request.isPending} disabled={request.isPending}>{request.isPending ? "Sending…" : request.isSuccess ? "Send another reset link" : "Send reset link"}</Button>
    </form>
  </RecoveryShell>;
}

export function ResetPasswordPage({ token }: { token?: string }) {
  const router = useRouter();
  const client = useQueryClient();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [show, setShow] = useState(false);
  const [validation, setValidation] = useState("");
  const reset = useMutation({ mutationFn: () => resetPassword(token!, password), onSuccess: async () => {
    await client.cancelQueries();
    client.clear();
    useAuthStore.getState().clearSession();
    useVouchRecoveryStore.getState().clear();
    setPassword(""); setConfirmation("");
    router.replace("/auth/login?passwordReset=true");
  } });
  const validToken = token && /^[A-Za-z0-9_-]{43}$/.test(token);
  function submit(event: FormEvent) {
    event.preventDefault(); setValidation("");
    if (password.length<10 || new TextEncoder().encode(password).length>72) { setValidation("Use at least 10 characters and at most 72 bytes for your password."); return; }
    if (password!==confirmation) { setValidation("The passwords do not match."); return; }
    if (validToken) reset.mutate();
  }
  return <RecoveryShell>
    <StepHeading title="Choose a new password" description="After resetting, sign in with your new password. Your existing sign-in sessions will be closed." />
    {!validToken ? <div role="alert" className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-700">This reset link is incomplete or invalid. <Link href="/auth/forgot-password" className="font-semibold underline">Request a new reset link.</Link></div> : <form onSubmit={submit} className="mt-7 space-y-5">
      <div><Label htmlFor="new-password">New password</Label><TextInput id="new-password" name="newPassword" type={show?"text":"password"} autoComplete="new-password" required minLength={10} maxLength={72} value={password} onChange={event => setPassword(event.target.value)} disabled={reset.isPending} /><p className="mt-2 text-xs text-muted">At least 10 characters.</p></div>
      <div><Label htmlFor="confirm-password">Confirm new password</Label><TextInput id="confirm-password" name="confirmPassword" type={show?"text":"password"} autoComplete="new-password" required minLength={10} maxLength={72} value={confirmation} onChange={event => setConfirmation(event.target.value)} disabled={reset.isPending} /></div>
      <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={show} onChange={event => setShow(event.target.checked)} />Show passwords</label>
      {(validation || reset.isError) && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{validation || reset.error?.message}</p>}
      {reset.isError && <Link href="/auth/forgot-password" className="block text-sm font-semibold text-brand underline">Request a new reset link</Link>}
      <Button type="submit" fullWidth loading={reset.isPending} disabled={reset.isPending}>{reset.isPending ? "Resetting…" : "Reset password"}</Button>
    </form>}
  </RecoveryShell>;
}
