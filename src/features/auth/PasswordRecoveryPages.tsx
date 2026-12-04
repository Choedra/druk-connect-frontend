"use client";

import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Mail } from "lucide-react";
import { requestPasswordReset, resetPassword } from "./api/passwordReset";
import { useAuthStore } from "./store/authStore";
import { useVouchRecoveryStore } from "./store/vouchRecoveryStore";
import { AuthCard, AuthShell, AuthSwitch } from "./ui/AuthShell";
import { Button, Hint, Label, PasswordInput, StepHeading, TextInput } from "./ui/Primitives";

/** Same frame as sign in: heading above a white card, sign-in link below. */
function RecoveryShell({ heading, children }: { heading: ReactNode; children: ReactNode }) {
  return (
    <AuthShell backHref="/auth/login" backLabel="Back to sign in">
      {heading}
      <AuthCard>{children}</AuthCard>
      <AuthSwitch prompt="Remembered it?" href="/auth/login" label="Sign in" />
    </AuthShell>
  );
}

function Notice({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="rounded-2xl border border-accent-line bg-accent-tint px-4 py-3 text-sm leading-6 text-accent-dark">
      {children}
    </p>
  );
}

function ErrorBox({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="rounded-2xl border border-danger/20 bg-danger-tint px-4 py-3 text-sm leading-6 text-danger">
      {children}
    </div>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [resendAt, setResendAt] = useState(0);
  const [notice, setNotice] = useState("");
  const request = useMutation({
    mutationFn: () => requestPasswordReset(email.trim().toLowerCase()),
    onSuccess: () => {
      setResendAt(Date.now() + 60000);
      setNotice("");
    },
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    if (Date.now() < resendAt) {
      setNotice("Please wait one minute before requesting another link.");
      return;
    }
    setNotice("");
    request.mutate();
  }

  return (
    <RecoveryShell
      heading={
        <StepHeading
          title="Forgot your"
          accent="password?"
          description="Enter your account email and we’ll send you a link to choose a new one."
        />
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <Label htmlFor="reset-email">Email</Label>
          <TextInput
            id="reset-email"
            name="email"
            type="email"
            inputMode="email"
            icon={Mail}
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            required
            maxLength={254}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              request.reset();
              setNotice("");
            }}
            placeholder="you@example.com"
            disabled={request.isPending}
          />
        </div>

        {request.isSuccess && (
          <Notice>
            {request.data.message} The link expires in 15 minutes. Only the newest link will work.
          </Notice>
        )}
        {notice && (
          <p role="status" className="text-sm text-muted">
            {notice}
          </p>
        )}
        {request.isError && <ErrorBox>{request.error.message}</ErrorBox>}

        <div className="pt-2">
          <Button type="submit" fullWidth loading={request.isPending} disabled={request.isPending}>
            {request.isPending ? "Sending…" : request.isSuccess ? "Send another reset link" : "Send reset link"}
          </Button>
        </div>
      </form>
    </RecoveryShell>
  );
}

export function ResetPasswordPage({ token }: { token?: string }) {
  const router = useRouter();
  const client = useQueryClient();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [validation, setValidation] = useState("");
  const reset = useMutation({
    mutationFn: () => resetPassword(token!, password),
    onSuccess: async () => {
      await client.cancelQueries();
      client.clear();
      useAuthStore.getState().clearSession();
      useVouchRecoveryStore.getState().clear();
      setPassword("");
      setConfirmation("");
      router.replace("/auth/login?passwordReset=true");
    },
  });
  const validToken = token && /^[A-Za-z0-9_-]{43}$/.test(token);

  function submit(event: FormEvent) {
    event.preventDefault();
    setValidation("");
    if (password.length < 10 || new TextEncoder().encode(password).length > 72) {
      setValidation("Use at least 10 characters and at most 72 bytes for your password.");
      return;
    }
    if (password !== confirmation) {
      setValidation("The passwords do not match.");
      return;
    }
    if (validToken) reset.mutate();
  }

  return (
    <RecoveryShell
      heading={
        <StepHeading
          title="Choose a new"
          accent="password"
          description="After resetting, sign in with your new password. Your other sessions will be signed out."
        />
      }
    >
      {!validToken ? (
        <ErrorBox>
          This reset link is incomplete or invalid.{" "}
          <Link href="/auth/forgot-password" className="font-bold underline">
            Request a new reset link.
          </Link>
        </ErrorBox>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div>
            <Label htmlFor="new-password">New password</Label>
            <PasswordInput
              id="new-password"
              name="newPassword"
              autoComplete="new-password"
              placeholder="Create a password"
              required
              minLength={10}
              maxLength={72}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={reset.isPending}
            />
            <Hint>At least 10 characters.</Hint>
          </div>
          <div>
            <Label htmlFor="confirm-password">Confirm new password</Label>
            <PasswordInput
              id="confirm-password"
              name="confirmPassword"
              autoComplete="new-password"
              placeholder="Type it again"
              required
              minLength={10}
              maxLength={72}
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              disabled={reset.isPending}
            />
          </div>

          {(validation || reset.isError) && (
            <ErrorBox>
              {validation || reset.error?.message}
              {reset.isError && (
                <Link href="/auth/forgot-password" className="mt-1 block font-bold underline">
                  Request a new reset link
                </Link>
              )}
            </ErrorBox>
          )}

          <div className="pt-2">
            <Button type="submit" fullWidth loading={reset.isPending} disabled={reset.isPending}>
              {reset.isPending ? "Resetting…" : "Reset password"}
            </Button>
          </div>
        </form>
      )}
    </RecoveryShell>
  );
}
