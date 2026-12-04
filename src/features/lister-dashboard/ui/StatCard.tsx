type StatCardProps = {
  label: string;
  value: string;
  /** Extra detail under the number. Hidden on phones, where three cards share one row. */
  description: string;
};

export function StatCard({ label, value, description }: StatCardProps) {
  return (
    <div className="rounded-3xl border border-line bg-white p-3.5 sm:p-5">
      <p className="text-xs font-medium leading-4 text-muted sm:text-faint sm:uppercase sm:tracking-[0.1em]">
        {label}
      </p>

      <p className="mt-2 text-2xl font-extrabold tracking-[-0.03em] text-ink sm:mt-3 sm:text-3xl">
        {value}
      </p>

      <p className="mt-1 hidden text-xs text-muted sm:block">{description}</p>
    </div>
  );
}
