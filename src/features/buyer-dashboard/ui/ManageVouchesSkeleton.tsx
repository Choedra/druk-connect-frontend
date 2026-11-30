export default function ManageVouchesSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="mb-6 sm:mb-8">
        <div className="h-7 w-48 rounded bg-line" />
        <div className="mt-2 h-4 w-56 rounded bg-line/60" />
      </div>
      <div className="grid gap-3 lg:grid-cols-2 lg:gap-4">
        <div className="h-36 rounded-2xl bg-line/60" />
        <div className="h-36 rounded-2xl bg-line/60" />
      </div>
    </div>
  );
}
