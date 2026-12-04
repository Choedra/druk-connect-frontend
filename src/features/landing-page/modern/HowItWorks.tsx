"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BadgeCheck, ClipboardList, MessageCircle, Search, Star, UserPlus, type LucideIcon } from "lucide-react";

import { Reveal } from "./Reveal";

type Step = { icon: LucideIcon; title: string; text: string };
type Mode = "find" | "offer";

const FLOWS: Record<Mode, { label: string; steps: Step[]; cta: { label: string; href: string } }> = {
  find: {
    label: "I need a service",
    steps: [
      { icon: Search, title: "Search your state", text: "Filter by category and state to find listers near you." },
      { icon: MessageCircle, title: "Contact the lister", text: "Sign in and message them on WhatsApp, straight from the listing." },
      { icon: Star, title: "Leave a review", text: "Once you've used the service, rate it to help the next person." },
    ],
    cta: { label: "Browse services", href: "/services" },
  },
  offer: {
    label: "I offer a service",
    steps: [
      { icon: UserPlus, title: "Create your account", text: "Sign up as a lister and verify your email." },
      { icon: BadgeCheck, title: "Get two vouches", text: "Ask two members who know you to vouch for you. It keeps the marketplace trustworthy." },
      { icon: ClipboardList, title: "Post your listing", text: "Add photos, your price and availability. People contact you directly." },
    ],
    cta: { label: "Sign up to List", href: "/auth/signup?role=LISTER" },
  },
};

export function HowItWorks() {
  const [mode, setMode] = useState<Mode>("find");
  const flow = FLOWS[mode];

  return (
    <section id="how-it-works" className="scroll-mt-20 bg-mist py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <Reveal className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold text-accent-dark">How it works</p>
            <h2 className="mt-1 text-[1.75rem] font-extrabold tracking-[-0.035em] text-ink sm:text-4xl">Simple, either way</h2>
          </div>
          <div role="tablist" aria-label="Choose a guide" className="inline-flex w-full rounded-full border border-line bg-white p-1 sm:w-auto">
            {(Object.keys(FLOWS) as Mode[]).map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                id={`how-tab-${key}`}
                aria-selected={mode === key}
                aria-controls="how-panel"
                onClick={() => setMode(key)}
                className={`relative flex-1 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-bold transition-colors sm:flex-none sm:px-5 ${mode === key ? "text-ink" : "text-muted hover:text-ink"}`}
              >
                {mode === key && <motion.span layoutId="how-pill" className="absolute inset-0 rounded-full bg-linear-to-r from-saffron to-ember" transition={{ type: "spring", stiffness: 450, damping: 34 }} />}
                <span className="relative">{FLOWS[key].label}</span>
              </button>
            ))}
          </div>
        </Reveal>

        <div id="how-panel" role="tabpanel" aria-labelledby={`how-tab-${mode}`} className="mt-7 sm:mt-10">
          <AnimatePresence mode="wait">
            <motion.ol
              key={mode}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="grid gap-3 sm:grid-cols-3 sm:gap-5"
            >
              {flow.steps.map(({ icon: Icon, title, text }, i) => (
                <li key={title} className="relative flex gap-4 rounded-3xl border border-line bg-white p-5 sm:flex-col sm:p-7">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-saffron to-flame text-white">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-accent-dark">Step {i + 1}</p>
                    <h3 className="mt-0.5 text-base font-bold text-ink sm:text-lg">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted sm:text-[15px]">{text}</p>
                  </div>
                  <span aria-hidden="true" className="absolute right-5 top-5 text-4xl font-extrabold leading-none tracking-tight text-line sm:text-5xl">
                    {i + 1}
                  </span>
                </li>
              ))}
            </motion.ol>
          </AnimatePresence>
          <Link href={flow.cta.href} className="group mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-ink hover:text-accent-dark sm:text-base">
            {flow.cta.label}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
