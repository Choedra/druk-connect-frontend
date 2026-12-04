"use client";

import { useAuthStore } from "./store/authStore";
import { useVouchRecoveryStore } from "./store/vouchRecoveryStore";
import { useLogin } from "./hooks/useLogin";
import { useQueryClient } from "@tanstack/react-query";
import { getDashboardRoute } from "@/src/shared/routes/getDashboardRoute";
import { useState } from "react";

import { useEmailVerification } from "./hooks/useEmailVerification";
import { useSignup } from "./hooks/useSignUp";

import { AccountDetails } from "./ui/sign-up/AccountDetails";
import { AgreeFinish } from "./ui/sign-up/AgreeFinish";
import { ChooseRole } from "./ui/sign-up/ChooseRole";
import { EmailVerification } from "./ui/sign-up/EmailVerification";
import { MemberVouch } from "./ui/sign-up/MemberVouch";
import { SignupSteps } from "./ui/sign-up/SignupSteps";
import { AuthShell } from "./ui/AuthShell";
import { useRouter, useSearchParams } from "next/navigation";

type SignupRole = "LISTER" | "BUYER";

type SignupData = {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  password: string;
};

type AccountField =
  | "firstName"
  | "lastName"
  | "email"
  | "phoneNumber"
  | "password";

const INITIAL_SIGNUP_DATA: SignupData = {
  firstName: "",
  lastName: "",
  email: "",
  phoneNumber: "",
  password: "",
};

const INITIAL_STEP = 1;

export default function SignupPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const finishSignIn = useLogin();
  const [finishError, setFinishError] = useState("");
  const searchParams = useSearchParams();

  const roleParam = searchParams.get("role");

  const initialRole: SignupRole | null =
    roleParam === "BUYER" || roleParam === "LISTER" ? roleParam : null;

  const [role, setRole] = useState<SignupRole | null>(initialRole);
  const [step, setStep] = useState(INITIAL_STEP);

  const [userId, setUserId] = useState<string | null>(null);

  const [signupData, setSignupData] = useState<SignupData>(INITIAL_SIGNUP_DATA);

  const [serverErrors, setServerErrors] = useState<
    Partial<Record<AccountField, string>>
  >({});

  const { mutate: signup, isPending: isSigningUp } = useSignup();

  const {
    mutate: verifyOtp,
    isPending: isVerifyingOtp,
    error: verificationError,
  } = useEmailVerification();

  /**
   * Lister:
   * 1. Account Details
   * 2. Email Verification
   * 3. Member Vouch
   * 4. Agree & Finish
   *
   * Buyer:
   * 1. Account Details
   * 2. Email Verification
   * 3. Agree & Finish
   */
  const totalSteps = role === "LISTER" ? 4 : 3;

  const goToNextStep = () => {
    setStep((currentStep) => Math.min(currentStep + 1, totalSteps));
  };

  const goToPreviousStep = () => {
    setStep((currentStep) => Math.max(currentStep - 1, INITIAL_STEP));
  };

  const handleRoleSelect = (selectedRole: SignupRole) => {
    setRole(selectedRole);
    setStep(INITIAL_STEP);
    setUserId(null);
    setSignupData(INITIAL_SIGNUP_DATA);
    setServerErrors({});
  };

  const handleAccountDetails = (data: SignupData) => {
    /**
     * The role must be selected before account details
     * can be submitted.
     */
    if (!role) {
      return;
    }

    /**
     * Store the narrowed value locally.
     *
     * This prevents TypeScript from treating `role`
     * as `SignupRole | null` when building the request.
     */
    const accessType: SignupRole = role;

    setServerErrors({});
    setSignupData(data);

    signup(
      {
        ...data,
        accessType,
        communityGuidelinesAccepted: true,
      },
      {
        onSuccess: (response) => {
          setUserId(response.userId);
          goToNextStep();
        },

        onError: (error) => {
          if (error.code === "EMAIL_EXISTS") {
            setServerErrors({
              email: "An account already exists with this email address.",
            });

            return;
          }

          if (error.code === "PHONE_EXISTS") {
            setServerErrors({
              phoneNumber: "An account already exists with this mobile number.",
            });

            return;
          }
        },
      },
    );
  };

  const handleVerifyEmail = (otp: string) => {
    if (!userId) {
      return;
    }

    verifyOtp(
      {
        userId,
        channel: "EMAIL",
        otp,
      },
      {
        onSuccess: () => {
          goToNextStep();
        },
      },
    );
  };

  const handleFinish = async () => {
    if (finishSignIn.isPending || !userId) return;
    setFinishError("");
    try {
      const response = await finishSignIn.mutateAsync({
        identifier: signupData.email,
        password: signupData.password,
      });
      if (response.loginStatus === "VOUCH_REQUIRED") {
        useAuthStore.getState().clearSession();
        useVouchRecoveryStore.getState().start(response);
        router.replace("/auth/vouch-recovery");
        return;
      }
      if (!response.tokens?.accessToken || !response.tokens?.refreshToken || response.tokens.user.id !== userId) {
        throw new Error("Unable to finish signing in. Please try again.");
      }
      // Clear any previous account's cached data before opening the new dashboard.
      await queryClient.cancelQueries();
      queryClient.clear();
      useVouchRecoveryStore.getState().clear();
      useAuthStore.getState().setSession(response.tokens);
      setSignupData(current => ({ ...current, password: "" }));
      router.replace(getDashboardRoute(response.tokens.user));
    } catch (error) {
      setFinishError(error instanceof Error ? error.message : "Unable to sign in. Please try again.");
    }
  };

  /**
   * Show role selection before the signup flow starts.
   */
  if (!role) {
    return (
      <AuthShell>
        <ChooseRole onSelect={handleRoleSelect} />
      </AuthShell>
    );
  }

  return (
    <AuthShell
      // Before the account exists, back returns to the role choice.
      onBack={step === 1 ? () => setRole(null) : undefined}
      backLabel={step === 1 ? "Back to account type" : "Back to home"}
      topSlot={<SignupSteps currentStep={step} totalSteps={totalSteps} />}
    >
        {/* STEP 1 — Account Details */}
        {step === 1 && (
          <AccountDetails role={role} onNext={handleAccountDetails} isLoading={isSigningUp} serverErrors={serverErrors} />
        )}

        {/* STEP 2 — Email Verification */}
        {step === 2 && userId && (
          <EmailVerification
            email={signupData.email}
            userId={userId}
            onNext={handleVerifyEmail}
            isLoading={isVerifyingOtp}
            error={verificationError}
          />
        )}

        {/* STEP 3 — Lister Vouch */}
        {step === 3 && role === "LISTER" && <MemberVouch userId={userId} onNext={goToNextStep} />}

        {/* STEP 3 — Buyer Finish */}
        {step === 3 && role === "BUYER" && (
          <AgreeFinish onFinish={handleFinish} role={role} isLoading={finishSignIn.isPending} />
        )}

        {/* STEP 4 — Lister Finish */}
        {step === 4 && role === "LISTER" && (
          <AgreeFinish onFinish={handleFinish} role={role} isLoading={finishSignIn.isPending} />
        )}

        {finishError && (
          <p role="alert" className="mt-4 rounded-2xl border border-danger/20 bg-danger-tint p-4 text-sm text-danger">
            {finishError}
          </p>
        )}
    </AuthShell>
  );
}
