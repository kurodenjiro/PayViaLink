import Link from "next/link";
import { notFound } from "next/navigation";

import { BrandMark } from "@/components/brand-mark";
import { PaymentSheet } from "@/components/payment-sheet";
import { getPaymentLink } from "@/lib/store";

export const dynamic = "force-dynamic";

type PaymentPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function PaymentPage({ params }: PaymentPageProps) {
  const { id } = await params;
  const paymentLink = getPaymentLink(id);

  if (!paymentLink) {
    notFound();
  }

  return (
    <main className="relative min-h-screen overflow-hidden px-5 py-5 sm:px-8 lg:px-10">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-x-8 top-20 h-[44rem] bg-grid-fade bg-[size:72px_72px] opacity-[0.12] [mask-image:linear-gradient(180deg,rgba(0,0,0,0.75),transparent_88%)]" />
      </div>

      <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-8">
        <header className="flex items-center justify-between rounded-full border border-black/5 bg-white/60 px-4 py-3 shadow-soft backdrop-blur sm:px-5">
          <BrandMark />
          <Link
            href="/"
            className="rounded-full border border-black/10 px-4 py-2 text-sm font-medium text-muted transition hover:border-accent/30 hover:text-ink"
          >
            Create another link
          </Link>
        </header>

        <section className="grid gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-start">
          <div className="space-y-6 lg:sticky lg:top-5">
            <div className="panel relative overflow-hidden rounded-[36px] p-8 shadow-float">
              <div className="pointer-events-none absolute -right-16 top-6 h-44 w-44 rounded-full bg-accent/12 blur-3xl" />

              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.38em] text-muted">
                Payment request
              </p>
              <h1 className="max-w-xl font-display text-4xl leading-[0.95] tracking-[-0.05em] sm:text-5xl">
                Pay {paymentLink.recipientName} into a fresh stealth address.
              </h1>
              <p className="mt-4 max-w-lg text-base leading-7 text-muted">
                Starkzap handles the gasless execution layer while the recipient&apos;s
                public meta keys generate a brand-new one-time receiving address for
                this payment.
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-[24px] border border-black/6 bg-white/80 p-5">
                  <p className="text-xs uppercase tracking-[0.28em] text-muted">
                    Recipient
                  </p>
                  <p className="mt-3 text-2xl font-semibold text-ink">
                    {paymentLink.recipientName}
                  </p>
                </div>
                <div className="rounded-[24px] border border-black/6 bg-white/80 p-5">
                  <p className="text-xs uppercase tracking-[0.28em] text-muted">
                    Privacy mode
                  </p>
                  <p className="mt-3 text-2xl font-semibold text-ink">
                    One-time per payment
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-[34px] border border-black/6 bg-[#101817] px-6 py-6 text-white shadow-float">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs uppercase tracking-[0.28em] text-white/60">
                  Attached message
                </p>
                <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] uppercase tracking-[0.28em] text-white/55">
                  {paymentLink.network} · {paymentLink.tokenSymbol}
                </div>
              </div>
              <p className="mt-4 text-base leading-7 text-white/90">
                {paymentLink.message || "No extra message attached to this request."}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[28px] border border-black/8 bg-white/72 p-5 shadow-soft">
                <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-muted">
                  Sender experience
                </p>
                <p className="mt-3 text-sm leading-6 text-muted">
                  No wallet connection, no gas setup, and no exposure to the recipient&apos;s
                  permanent account.
                </p>
              </div>
              <div className="rounded-[28px] border border-accent/20 bg-accent-soft p-5 shadow-soft">
                <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-accent">
                  Privacy
                </p>
                <p className="mt-3 text-sm leading-6 text-muted">
                  This payment creates a new stealth destination and encrypted note for
                  the receiver vault.
                </p>
              </div>
            </div>
          </div>

          <PaymentSheet paymentLink={paymentLink} />
        </section>
      </div>
    </main>
  );
}
