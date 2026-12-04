"use client";

import { ArrowRight, BriefcaseBusiness, ShoppingBag } from "lucide-react";

import { AuthSwitch } from "../AuthShell";
import { StepHeading } from "../Primitives";

type SignupRole = "BUYER" | "LISTER";

type ChooseRoleProps = {
  onSelect: (role: SignupRole) => void;
};

const ROLES = [
  {
    role: "BUYER" as const,
    title: "Sign up to Vouch",
    description:
      "Vouch for trusted listers and help build trust in the community.",
    action: "Continue as Buyer",
    icon: ShoppingBag,
  },
  {
    role: "LISTER" as const,
    title: "Sign up to List",
    description:
      "List your products and services and build trust with the community.",
    action: "Become a Lister",
    icon: BriefcaseBusiness,
    badge: "Vouched",
  },
];

export function ChooseRole({ onSelect }: ChooseRoleProps) {
  return (
    <div className="w-full">
      <StepHeading title="Join the" accent="community" description="How do you want to use Bhutanese Marketplace?" />

      <div className="space-y-3">
        {ROLES.map((role) => (
          <RoleCard
            key={role.role}
            role={role.role}
            title={role.title}
            description={role.description}
            action={role.action}
            icon={role.icon}
            badge={role.badge}
            onSelect={onSelect}
          />
        ))}
      </div>

      <AuthSwitch prompt="Already a member?" href="/auth/login" label="Sign in" />
    </div>
  );
}

function RoleCard({
  role,
  title,
  description,
  action,
  icon: Icon,
  badge,
  onSelect,
}: {
  role: SignupRole;
  title: string;
  description: string;
  action: string;
  icon: typeof ShoppingBag;
  badge?: string;
  onSelect: (role: SignupRole) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(role)}
      className="group flex w-full gap-4 rounded-3xl border border-line bg-white p-5 text-left shadow-[0_18px_44px_-30px_rgba(20,22,42,0.35)] transition-all duration-200 hover:border-accent-line active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-accent/20 motion-reduce:transition-none"
    >
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-saffron to-flame text-ink">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="text-lg font-extrabold tracking-[-0.02em] text-ink">{title}</span>
          {badge && <span className="rounded-full bg-jade-tint px-2 py-0.5 text-[11px] font-bold text-jade">{badge}</span>}
        </span>
        <span className="mt-1 block text-sm leading-relaxed text-muted">{description}</span>
        <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-extrabold text-accent-dark">
          {action}
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
        </span>
      </span>
    </button>
  );
}
