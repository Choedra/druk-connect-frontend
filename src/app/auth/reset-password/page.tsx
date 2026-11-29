import { ResetPasswordPage } from "@/src/features/auth/PasswordRecoveryPages";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Reset password | Bhutanese Marketplace", robots: { index: false, follow: false }, referrer: "no-referrer" };
export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return <ResetPasswordPage token={token} />;
}
