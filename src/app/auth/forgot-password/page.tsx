import { ForgotPasswordPage } from "@/src/features/auth/PasswordRecoveryPages";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Forgot password | Bhutanese Marketplace", robots: { index: false, follow: false } };
export default function Page() { return <ForgotPasswordPage />; }
