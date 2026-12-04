import Link from "next/link";

import { Reveal } from "./Reveal";

export function CallToAction() {
  return (
    <section className="pb-14 sm:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-linear-to-br from-saffron via-ember to-flame px-6 py-12 text-center sm:px-12 sm:py-16">
            <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-white/15" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-16 h-72 w-72 rounded-full bg-white/10" />
            <h2 className="relative mx-auto max-w-2xl text-[1.9rem] font-extrabold leading-tight tracking-[-0.035em] text-ink sm:text-5xl">
              Have a skill or service to offer?
            </h2>
            <p className="relative mx-auto mt-3 max-w-xl text-[15px] font-semibold text-ink/80 sm:mt-4 sm:text-lg">
              Cooking, tutoring, driving or tax help. List it for free and reach the community near you.
            </p>
            <div className="relative mt-7 flex flex-col justify-center gap-2.5 sm:mt-9 sm:flex-row sm:gap-3">
              <Link href="/auth/signup?role=LISTER" className="rounded-full bg-ink px-7 py-3.5 text-base font-bold text-white transition-transform hover:scale-[1.03] active:scale-[0.97]">
                Sign up to List
              </Link>
              <Link href="/services" className="rounded-full border-2 border-ink/25 px-7 py-3.5 text-base font-bold text-ink transition-colors hover:bg-ink/5">
                Browse services
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
