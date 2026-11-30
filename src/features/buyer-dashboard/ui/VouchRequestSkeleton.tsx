export default function VouchRequestSkeleton() {
  return (
    <div role="status" className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
      {[1, 2].map((item) => (
        <div key={item} className="flex animate-pulse gap-3 p-4 sm:p-5">
          <div className="h-10 w-10 shrink-0 rounded-full bg-line/60" />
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
