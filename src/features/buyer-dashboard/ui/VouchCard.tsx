import { Mail, Phone } from "lucide-react";

import type { GivenVouch } from "../types/vouchRequest";
import VouchStatus from "./VouchStatus";

type VouchCardProps = {
  vouch: GivenVouch;
  onWithdraw: () => void;
};

export default function VouchCard({ vouch, onWithdraw }: VouchCardProps) {
  const vouchedDate = new Date(vouch.vouchedAt).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const isActive = vouch.vouchStatus === "ACTIVE";

  return (
    <article className="rounded-2xl border border-line bg-white p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sky-soft text-sm font-bold text-sky">
          {getInitials(vouch.listerName)}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[15px] font-semibold text-ink">{vouch.listerName}</h3>
          <p className="mt-0.5 text-xs text-muted">Vouched {vouchedDate}</p>
        </div>

        <VouchStatus
          status={vouch.vouchStatus}
          withdrawalPending={vouch.withdrawalPending}
        />
      </div>

      <div className="mt-3 space-y-1.5 text-sm text-muted">
        <p className="flex min-w-0 items-center gap-2">
          <Mail aria-hidden="true" className="h-4 w-4 shrink-0 text-faint" />
          <span className="truncate">{vouch.listerEmail || "Email private"}</span>
        </p>
        <p className="flex items-center gap-2">
          <Phone aria-hidden="true" className="h-4 w-4 shrink-0 text-faint" />
          <span>{vouch.listerPhoneNumber || "Phone number private"}</span>
        </p>
      </div>

      {isActive && !vouch.withdrawalPending && (
        <div className="mt-2 flex justify-end">
          <button
            type="button"
            onClick={onWithdraw}
            className="inline-flex h-9 items-center rounded-full px-3 text-sm font-semibold text-danger transition-colors hover:bg-danger-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky"
          >
            Withdraw vouch
          </button>
        </div>
      )}
    </article>
  );
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
