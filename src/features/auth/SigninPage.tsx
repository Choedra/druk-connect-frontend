"use client";

import { useVouchRecoveryStore } from "./store/vouchRecoveryStore";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { AuthCard, AuthPromises, AuthShell, AuthSwitch } from "./ui/AuthShell";
import { StepHeading } from "./ui/Primitives";

import { SignInForm } from "./ui/sign-in/SignInForm";
import { useLogin } from "./hooks/useLogin";
import { useAuthStore } from "./store/authStore";
import { reviewReturnPath } from "@/src/shared/routes/reviewReturnPath";
import { getDashboardRoute } from "@/src/shared/routes/getDashboardRoute";

export default function SignInPage({ redirectTo, passwordReset = false }: { redirectTo?: string; passwordReset?: boolean }) {
  const router = useRouter();
  const reduce = useReducedMotion();

  const completionNotice = useVouchRecoveryStore(
    (state) => state.completionNotice,
  );

  const [serverError, setServerError] = useState("");

  const { mutate: login, isPending } = useLogin();

  const setSession = useAuthStore((state) => state.setSession);

  const handleSignIn = (data: { email: string; password: string }) => {
    setServerError("");
    useVouchRecoveryStore.getState().dismissCompletionNotice();

    login(
      {
        identifier: data.email,
        password: data.password,
      },
      {
        onSuccess: (response) => {
          if (response.loginStatus === "VOUCH_REQUIRED") {
            useAuthStore.getState().clearSession();
            useVouchRecoveryStore.getState().start(response);
            setServerError(response.message);
            router.push("/auth/vouch-recovery");
            return;
          }
          if (
            response.loginStatus !== "AUTHENTICATED" ||
            !response.tokens?.accessToken ||
            !response.tokens?.refreshToken
          ) {
            useAuthStore.getState().clearSession();
            setServerError("Unable to sign in: invalid login response.");
            return;
          }
          useVouchRecoveryStore.getState().clear();
          setSession(response.tokens);

          router.push(
            response.tokens.user.accessType === "BUYER"
              ? (redirectTo === "/buyer-dashboard/requests" ? redirectTo : reviewReturnPath(redirectTo)) ||
                  getDashboardRoute(response.tokens.user)
              : getDashboardRoute(response.tokens.user),
          );
        },

        onError: (error) => {
          setServerError(
            error.message || "Unable to sign in. Please try again.",
          );
        },
      },
    );
  };

  const reviewNotice = reviewReturnPath(redirectTo)?.startsWith("/buyer-dashboard/services/");

  return (
    <AuthShell>
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <StepHeading title="Welcome" accent="back" description="Sign in to buy, sell and find help from your community." />
      </motion.div>

      {(reviewNotice || passwordReset || completionNotice) && (
        <div role="status" className="mb-6 space-y-2">
          {reviewNotice && (
            <Notice>Sign in with the invited Buyer account to review this service. We’ll return you to the review form after login.</Notice>
          )}
          {passwordReset && <Notice>Password reset successfully. Sign in with your new password.</Notice>}
          {completionNotice && <Notice>You have now met the minimum required vouches. Please sign in to restore full access.</Notice>}
        </div>
      )}

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
      >
        <AuthCard>
          <SignInForm onSubmit={handleSignIn} isLoading={isPending} serverError={serverError} />
        </AuthCard>
      </motion.div>

      <AuthSwitch prompt="New here?" href="/auth/signup?role=BUYER" label="Create an account" />

      <AuthPromises />
    </AuthShell>
  );
}


function Notice({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl border border-accent-line bg-accent-tint px-4 py-3 text-sm leading-5 text-accent-dark">{children}</p>;
}
