"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LayoutDashboard, Menu, X } from "lucide-react";

import { useAuthStore } from "@/src/features/auth/store/authStore";
import { getDashboardRoute } from "@/src/shared/routes/getDashboardRoute";
import { Brand } from "./Brand";

const NAV = [
  { href: "/services", label: "Browse services" },
  { href: "/#categories", label: "Categories" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#faq", label: "FAQ" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const hydrated = useAuthStore((s) => s.hydrated);
  const signedIn = hydrated && isAuthenticated && user;

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-cream/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
        <Brand />

        <nav aria-label="Main" className="hidden items-center gap-0.5 lg:flex xl:gap-1">
          {NAV.map((l) => (
            <Link key={l.href} href={l.href} className="whitespace-nowrap rounded-full px-2.5 py-2 text-[0.88rem] font-semibold text-muted xl:px-3.5 xl:text-[0.92rem] transition-colors hover:bg-white hover:text-ink">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-1.5 lg:flex xl:gap-2">
          {signedIn ? (
            <Link href={getDashboardRoute(user)} className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-linear-to-r from-saffron to-ember px-5 py-2.5 text-[0.92rem] font-bold text-ink transition-transform hover:scale-[1.03]">
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/auth/login" className="whitespace-nowrap rounded-full px-3 py-2 text-[0.88rem] font-bold text-ink hover:bg-mist xl:px-4 xl:text-[0.92rem]">
                Sign in
              </Link>
              <Link href="/auth/signup?role=BUYER" className="whitespace-nowrap rounded-full border border-line px-3.5 py-2.5 text-[0.88rem] xl:px-4.5 xl:text-[0.92rem] font-bold text-ink transition-colors hover:border-ink/25">
                Sign up to Vouch
              </Link>
              <Link href="/auth/signup?role=LISTER" className="whitespace-nowrap rounded-full bg-linear-to-r from-saffron to-ember px-4 py-2.5 text-[0.88rem] font-bold text-ink transition-transform hover:scale-[1.03] xl:px-5 xl:text-[0.92rem]">
                Sign up to List
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5 lg:hidden">
          {hydrated && (
            <Link
              href={signedIn ? getDashboardRoute(user) : "/auth/login"}
              className="inline-flex h-9 items-center rounded-full border border-line bg-white px-4 text-sm font-bold text-ink"
            >
              {signedIn ? "Dashboard" : "Sign in"}
            </Link>
          )}
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
            className="grid h-9 w-9 place-items-center rounded-full border border-line bg-white text-ink"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-line bg-cream lg:hidden"
          >
            <div className="px-4 pb-5 pt-2 sm:px-8">
              <nav aria-label="Mobile" className="flex flex-col">
                {NAV.map((l) => (
                  <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 text-base font-bold text-ink hover:bg-mist">
                    {l.label}
                  </Link>
                ))}
              </nav>
              {!signedIn && (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Link href="/auth/signup?role=BUYER" className="rounded-full border border-line py-3 text-center text-sm font-bold text-ink">
                    Sign up to Vouch
                  </Link>
                  <Link href="/auth/signup?role=LISTER" className="rounded-full bg-linear-to-r from-saffron to-ember py-3 text-center text-sm font-bold text-ink">
                    Sign up to List
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
