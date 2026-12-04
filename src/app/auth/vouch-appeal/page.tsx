import type { Metadata } from "next";
import { VouchAppealForm } from "@/src/features/auth/VouchAppealForm";
import { AuthShell } from "@/src/features/auth/ui/AuthShell";
import { StepHeading } from "@/src/features/auth/ui/Primitives";

export const metadata: Metadata = {
  title: "Vouch appeal — Bhutanese Marketplace",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return (
    <AuthShell backHref="/auth/login" backLabel="Back to sign in">
      <StepHeading
        title="Ask for a"
        accent="review"
        description="An admin reads your appeal and decides whether your account can receive vouches again."
      />
      <VouchAppealForm token={token} />
    </AuthShell>
  );
}
