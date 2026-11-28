/** Shared server-rendered fallback while the service API is responding. */
export function ServiceDetailLoading() {
  return (
    <div role="status" aria-busy="true" className="mx-auto w-full max-w-7xl space-y-7 px-5 py-8 sm:px-8">
      <span className="sr-only">Loading service details…</span>
      <div aria-hidden="true" className="space-y-7 motion-safe:animate-pulse">
        <div className="h-4 w-40 rounded bg-slate-200" />
        <div className="aspect-[16/7] w-full rounded-2xl bg-slate-200" />
        <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(260px,1fr)]">
          <div className="space-y-5">
            <div className="h-4 w-24 rounded bg-slate-200" />
            <div className="h-9 w-3/4 rounded bg-slate-200" />
            <div className="h-4 w-1/2 rounded bg-slate-200" />
            <div className="space-y-3 border-t border-slate-200 pt-6">
              <div className="h-5 w-40 rounded bg-slate-200" />
              <div className="h-4 w-full rounded bg-slate-200" />
              <div className="h-4 w-full rounded bg-slate-200" />
              <div className="h-4 w-2/3 rounded bg-slate-200" />
            </div>
          </div>
          <div className="space-y-5 rounded-2xl border border-slate-200 p-6">
            <div className="flex items-center gap-3"><div className="h-14 w-14 rounded-full bg-slate-200" /><div className="h-5 w-32 rounded bg-slate-200" /></div>
            <div className="h-4 w-3/4 rounded bg-slate-200" />
            <div className="h-4 w-1/2 rounded bg-slate-200" />
            <div className="h-11 w-full rounded-full bg-slate-200" />
          </div>
        </div>
      </div>
    </div>
  );
}
