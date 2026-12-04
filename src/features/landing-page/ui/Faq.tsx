import { ChevronDown } from "lucide-react";

// Keep these answers in step with how the product actually works.
export type FaqItem = {
  q: string;
  /** One entry per paragraph. */
  a: string[];
  /** Optional numbered list shown after the paragraphs. */
  steps?: string[];
};

export const FAQS: FaqItem[] = [
  {
    q: "What is Bhutanese Marketplace for?",
    a: [
      "Bhutanese Marketplace helps members of the Bhutanese community find and offer services. It aims to reduce online scams and build trust by letting members share their experiences through ratings and reviews.",
    ],
  },
  {
    q: "Do I need an account to browse the listed services?",
    a: [
      "No. Anyone can browse service listings. You’ll need an account to contact a lister or leave a rating and review after using a service.",
    ],
  },
  {
    q: "What information do I need to create an account?",
    a: ["Use your personal email address to sign up and verify your account."],
  },
  {
    q: "What are the steps involved in listing a service?",
    a: [],
    steps: [
      "When you create an account, provide two vouchers. A voucher is someone who knows you personally and is familiar with your business or the service you offer.",
      "Both vouchers must confirm that your business or service is genuine.",
      "Once both vouchers have verified your business or service, you can become a lister and create your service listing.",
    ],
  },
  {
    q: "Why are vouchers important on Bhutanese Marketplace?",
    a: [
      "Vouchers help build trust and reduce scams. Choose people who know you personally, are familiar with your business or service, and are willing to confirm that it is genuine.",
      "A voucher can withdraw their support if they believe your business or service is misleading or fraudulent. You need at least two active vouchers to use your lister account. If a withdrawal leaves you with fewer than two, you’ll need a replacement voucher before you can use your lister account again.",
    ],
  },
  {
    q: "Does it cost anything to use Bhutanese Marketplace?",
    a: [
      "No. Joining Bhutanese Marketplace is free, and there are no listing fees. If you choose to use a service, you agree on the price and payment arrangements directly with the lister.",
    ],
  },
  {
    q: "How do I contact a lister?",
    a: [
      "Open the service listing you’re interested in and click Message on WhatsApp. If you’re new to Bhutanese Marketplace, you’ll be prompted to create an account. If you already have an account, sign in to message the lister directly on WhatsApp.",
      "You can also sign in and browse services using your User Account.",
    ],
  },
  {
    q: "What if something goes wrong?",
    a: [
      "If you suspect a scam or notice suspicious activity, sign in, open the listing, and select “Report scam or suspicious activity”. Our admins review every report.",
    ],
  },
];

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-20 border-t border-line py-8 sm:py-20 lg:py-24">
      <div className="mx-auto grid max-w-7xl gap-4 px-5 sm:gap-10 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">Frequently asked questions</h2>
        </div>
        <div className="flex flex-col gap-2 sm:gap-3 lg:col-span-8">
          {FAQS.map((f) => (
            <details key={f.q} className="group rounded-2xl border border-line bg-white open:bg-canvas">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-4 py-3.5 text-[15px] font-semibold sm:gap-6 sm:px-6 sm:py-5 sm:text-base text-ink">
                {f.q}
                <ChevronDown
                  className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-180 motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </summary>
              <div className="flex flex-col gap-3 px-4 pb-4 text-sm leading-relaxed text-muted sm:px-6 sm:pb-6 sm:text-base">
                {f.a.map((para) => (
                  <p key={para}>{para}</p>
                ))}
                {f.steps && (
                  <ol className="list-decimal space-y-2 pl-5">
                    {f.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                )}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
