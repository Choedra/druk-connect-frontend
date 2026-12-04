import Link from "next/link";

/** Logo: the "Bhutanese Marketplace" wordmark. */
export function Brand() {
  return (
    <Link href="/" aria-label="Bhutanese Marketplace home" className="inline-flex items-center">
      <span className="whitespace-nowrap text-[1.1rem] font-extrabold tracking-[-0.025em] text-ink max-[379px]:text-[0.9rem]">
        Bhutanese <span className="bg-linear-to-r from-accent-dark to-flame bg-clip-text text-transparent">Marketplace</span>
      </span>
    </Link>
  );
}
