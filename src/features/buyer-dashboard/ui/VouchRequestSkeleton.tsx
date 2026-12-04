export default function VouchRequestSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-3">
      {[1, 2].map((item) => (
        <div key={item} className="flex animate-pulse gap-3.5 rounded-3xl border border-line bg-white p-5 sm:p-6">
          <div className="h-12 w-12 shrink-0 rounded-full bg-line/60" />
          <div className="flex-1 space-y-2 pt-1">
            <div className="h-4 w-1/2 rounded bg-line/60" />
            <div className="h-3 w-3/4 rounded bg-line/40" />
          </div>
        </div>
      ))}
      <span className="sr-only">Loading your requests…</span>
    </div>
  );
}
