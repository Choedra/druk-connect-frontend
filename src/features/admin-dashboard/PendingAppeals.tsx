"use client";
import { useState } from "react";
import AdminCaseTable, { type CaseKind } from "./AdminCaseTable";
export default function PendingAppeals() {
  const [tab, setTab] = useState<CaseKind>("scam-appeals");
  return (
    <div className="space-y-6">
      <nav
        aria-label="Appeal types"
        className="flex gap-2 border-b border-line pb-3"
      >
        {[
          ["scam-appeals", "Scam appeals"],
          ["vouch-appeals", "Vouch appeals"],
        ].map(([key, label]) => (
          <button
            key={key}
            aria-pressed={tab === key}
            className={`rounded-lg px-4 py-2 text-sm font-semibold ${tab === key ? "bg-brand text-white" : "border border-line"}`}
            onClick={() => setTab(key as CaseKind)}
          >
            {label}
          </button>
        ))}
      </nav>
      <AdminCaseTable key={tab} kind={tab} />
    </div>
  );
}
