import { IncomingVouchRequests } from "@/src/features/buyer-dashboard/ui/IncomingVouchRequests";
import { OfferVouchPanel } from "@/src/features/buyer-dashboard/ui/OfferVouchPanel";
import { PageHeader } from "@/src/shared/dashboard/PageHeader";

export default function RequestsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title={
          <>
            Vouch{" "}
            <span className="bg-linear-to-r from-accent-dark via-ember to-flame bg-clip-text text-transparent">
              requests
            </span>
          </>
        }
        description="Listers you know can ask for your vouch. You can also offer one."
      />

      <section aria-label="Vouch requests">
        <IncomingVouchRequests />
      </section>

      <OfferVouchPanel />
    </div>
  );
}
