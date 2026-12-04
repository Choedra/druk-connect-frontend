"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";

import { FAQS } from "../ui/Faq";
import { Reveal } from "./Reveal";

export function FaqSection() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-20 pb-14 sm:pb-24">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-8 lg:grid-cols-12 lg:gap-12">
        <Reveal className="lg:col-span-4">
          <p className="text-sm font-bold text-accent-dark">FAQ</p>
          <h2 className="mt-1 text-[1.75rem] font-extrabold leading-tight tracking-[-0.035em] text-ink sm:text-4xl">Questions, answered</h2>
        </Reveal>
        <div className="divide-y divide-line rounded-3xl border border-line bg-white lg:col-span-8">
          {FAQS.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-bold text-ink sm:px-7 sm:py-5 sm:text-base"
                  >
                    {f.q}
                    <motion.span
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ type: "spring", stiffness: 400, damping: 26 }}
                      className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${isOpen ? "bg-linear-to-br from-saffron to-flame text-ink" : "bg-mist text-ink"}`}
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </motion.span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-panel-${i}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="flex flex-col gap-3 px-5 pb-5 text-sm leading-relaxed text-muted sm:px-7 sm:pb-6 sm:text-[15px]">
                        {f.a.map((p) => (
                          <p key={p}>{p}</p>
                        ))}
                        {f.steps && (
                          <ol className="list-decimal space-y-2 pl-5">
                            {f.steps.map((s) => (
                              <li key={s}>{s}</li>
                            ))}
                          </ol>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
