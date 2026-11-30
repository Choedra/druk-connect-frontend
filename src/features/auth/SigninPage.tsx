"use client";

import { useVouchRecoveryStore } from "./store/vouchRecoveryStore";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { SignInForm } from "./ui/sign-in/SignInForm";
import { SignInBrandPanel } from "./ui/sign-in/SignInBrandPanel";
import { useLogin } from "./hooks/useLogin";
import { useAuthStore } from "./store/authStore";
import { reviewReturnPath } from "@/src/shared/routes/reviewReturnPath";
import { getDashboardRoute } from "@/src/shared/routes/getDashboardRoute";

export default function SignInPage({ redirectTo, passwordReset = false }: { redirectTo?: string; passwordReset?: boolean }) {
  const router = useRouter();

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

  return (
    <main className="min-h-screen bg-background text-ink lg:flex">
      <SignInBrandPanel />

      <section className="flex min-h-screen min-w-0 flex-1 flex-col lg:ml-[41%]">
        {/* Mobile brand bar (the side panel is hidden below lg) */}
        <header className="border-b border-line bg-background/85 px-6 py-4 backdrop-blur-md lg:hidden">
          <Link
            href="/"
            aria-label="Bhutanese Marketplace home"
            className="inline-flex items-center gap-2.5 text-ink"
          >
            <span className="text-[18px] font-extrabold leading-none tracking-tight">
              Bhutanese Marketplace
            </span>
          </Link>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="flex min-h-full justify-center px-6 pb-16 pt-8 sm:px-10 lg:px-12 lg:py-12">
            <div className="w-full max-w-110 lg:my-auto">
              {reviewReturnPath(redirectTo)?.startsWith(
                "/buyer-dashboard/services/",
              ) && (
                <p className="mb-6 rounded-lg bg-brand-tint p-4 text-sm text-brand">
                  Sign in with the invited Buyer account to review this service.
                  We’ll return you to the review form after login.
                </p>
              )}
              {passwordReset && <p role="status" className="mb-6 rounded-lg bg-brand-tint p-4 text-sm text-brand">Password reset successfully. Sign in with your new password.</p>}
              {completionNotice && (
                <p
                  role="status"
                  className="mb-6 rounded-lg bg-brand-tint p-4 text-brand"
                >
                  You have now met the minimum required vouches. Please sign in
                  to restore full access.
                </p>
              )}
              <SignInForm
                onSubmit={handleSignIn}
                isLoading={isPending}
                serverError={serverError}
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
