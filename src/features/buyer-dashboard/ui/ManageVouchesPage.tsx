"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { useGivenVouches } from "../hooks/useGivenVouches";
import { useWithdrawVouch } from "../hooks/useWithdrawVouch";
import { GivenVouch } from "../types/vouchRequest";
import ManageVouchesSkeleton from "./ManageVouchesSkeleton";
import VouchesError from "./VouchesError";
import EmptyVouches from "./EmptyVouches";
import WithdrawVouchModal from "./WithdrawVouchModal";
import VouchCard from "./VouchCard";
import { PageHeader } from "@/src/shared/dashboard/PageHeader";
import { showSuccess } from "@/src/shared/ui/toast";

export default function ManageVouchesPage() {
  const { data, isLoading, isError, error } = useGivenVouches();

  const queryClient = useQueryClient();
  const withdrawVouchMutation = useWithdrawVouch();

  const [selectedVouch, setSelectedVouch] = useState<GivenVouch | null>(null);
  const [withdrawalReason, setWithdrawalReason] = useState("");

  if (isLoading) {
    return <ManageVouchesSkeleton />;
  }

  if (isError) {
    return (
      <VouchesError
        message={
          error instanceof Error
            ? error.message
            : "Something went wrong while loading your vouches."
        }
      />
    );
  }

  const vouches = data?.vouches ?? [];
  const totalVouchedUsers = data?.totalVouchedUsers ?? 0;

  const handleOpenWithdrawal = (vouch: GivenVouch) => {
    setSelectedVouch(vouch);
    setWithdrawalReason("");
    withdrawVouchMutation.reset();
  };

  const handleCloseWithdrawal = () => {
    if (withdrawVouchMutation.isPending) {
      return;
    }

    setSelectedVouch(null);
    setWithdrawalReason("");
    withdrawVouchMutation.reset();
  };

  const handleSubmitWithdrawal = async () => {
    if (!selectedVouch || !withdrawalReason.trim()) {
      return;
    }

    try {
      await withdrawVouchMutation.mutateAsync({
        vouchId: selectedVouch.vouchId,
        reason: withdrawalReason.trim(),
      });

      await queryClient.invalidateQueries({
        queryKey: ["given-vouches"],
      });

      handleCloseWithdrawal();
      showSuccess("Withdrawal request sent for review.");
    } catch {
      // The mutation error is displayed by the modal.
    }
  };

  return (
    <>
      <div>
        <PageHeader
          title="Manage vouches"
          description={
            totalVouchedUsers === 1
              ? "You've vouched for 1 person."
              : `You've vouched for ${totalVouchedUsers} people.`
          }
        />

        <section aria-label="Your vouches">
          {vouches.length === 0 ? (
            <EmptyVouches />
          ) : (
            <div className="grid gap-3 lg:grid-cols-2 lg:gap-4">
              {vouches.map((vouch) => (
                <VouchCard
                  key={vouch.vouchId}
                  vouch={vouch}
                  onWithdraw={() => handleOpenWithdrawal(vouch)}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {selectedVouch && (
        <WithdrawVouchModal
          vouch={selectedVouch}
          reason={withdrawalReason}
          isSubmitting={withdrawVouchMutation.isPending}
          error={
            withdrawVouchMutation.error instanceof Error
              ? withdrawVouchMutation.error.message
              : null
          }
          onReasonChange={setWithdrawalReason}
          onClose={handleCloseWithdrawal}
          onSubmit={handleSubmitWithdrawal}
        />
      )}
    </>
  );
}
