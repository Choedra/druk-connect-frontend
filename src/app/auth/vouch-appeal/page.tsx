import type { Metadata } from "next";
import Link from "next/link";
import { VouchAppealForm } from "@/src/features/auth/VouchAppealForm";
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
    <main className="min-h-screen bg-background p-6 py-12">
      <div className="mx-auto max-w-2xl space-y-5">
        <Link href="/auth/login" className="text-brand underline">
          Back to sign in
        </Link>
        <VouchAppealForm token={token} />
      </div>
    </main>
  );
}
