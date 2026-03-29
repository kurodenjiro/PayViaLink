"use client";

import { motion } from "framer-motion";
import { useState } from "react";

import type { PaymentLink, PaymentReceipt } from "@/lib/types";
import { cn, formatAmount } from "@/lib/utils";

type PaymentSheetProps = {
  paymentLink: PaymentLink;
};

type PayResponse = {
  payment: PaymentReceipt;
};

const flowFacts = [
  {
    label: "Execution",
    value: "Gasless via Starkzap + paymaster",
  },
  {
    label: "Privacy",
    value: "Fresh stealth address per payment",
  },
  {
    label: "Receiver model",
    value: "Meta keys + encrypted note",
  },
];

export function PaymentSheet({ paymentLink }: PaymentSheetProps) {
  const [amount, setAmount] = useState(paymentLink.fixedAmount ?? "");
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<PaymentReceipt | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handlePay() {
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/pay", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          paymentLinkId: paymentLink.id,
          amount,
        }),
      });

      const data = (await response.json()) as PayResponse & { error?: string };

      if (!response.ok) {
        throw new Error(data.error || "Unable to complete payment.");
      }

      setReceipt(data.payment);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to complete payment.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (receipt) {
    return (
      <motion.section
        initial={{ opacity: 0, y: 26 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="panel rounded-[36px] p-6 shadow-float sm:p-8"
      >
        <div className="rounded-[30px] border border-white/8 bg-[linear-gradient(180deg,#111a19_0%,#0c1413_100%)] p-6 text-white">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs uppercase tracking-[0.32em] text-white/60">
              Payment sent successfully
            </p>
            <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] uppercase tracking-[0.28em] text-white/60">
              Sponsored execution
            </div>
          </div>

          <h2 className="mt-4 text-4xl font-semibold tracking-[-0.05em]">
            {formatAmount(receipt.amount)} {receipt.tokenSymbol} sent into a fresh
            stealth address
          </h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-white/72">
            This payment used the recipient&apos;s public meta keys to derive a one-time
            receiving address and encrypted note before the Starknet transfer was sent.
          </p>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_1fr_220px]">
          <div className="rounded-[26px] border border-black/8 bg-white/80 p-5">
            <p className="text-xs uppercase tracking-[0.28em] text-muted">Tx hash</p>
            <p className="mt-3 break-all font-mono text-sm text-ink">{receipt.txHash}</p>
          </div>
          <div className="rounded-[26px] border border-black/8 bg-white/80 p-5">
            <p className="text-xs uppercase tracking-[0.28em] text-muted">
              One-time stealth address
            </p>
            <p className="mt-3 break-all font-mono text-sm text-ink">
              {receipt.stealthAddress}
            </p>
          </div>
          <div className="rounded-[26px] border border-accent/20 bg-accent-soft p-5">
            <p className="text-xs uppercase tracking-[0.28em] text-accent">
              Receiver state
            </p>
            <p className="mt-3 text-sm leading-6 text-muted">
              The receiver vault can now decrypt this note and derive the matching
              one-time key.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <a
            href={receipt.explorerUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-black"
          >
            View on Starkscan
          </a>
          <button
            type="button"
            onClick={() => {
              setReceipt(null);
              setError(null);
              setAmount(paymentLink.fixedAmount ?? "");
            }}
            className="rounded-full border border-black/8 px-5 py-3 text-sm font-semibold text-ink transition hover:border-accent/25 hover:bg-white"
          >
            Send another payment
          </button>
        </div>
      </motion.section>
    );
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 26 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut", delay: 0.08 }}
      className="panel rounded-[36px] p-6 shadow-float sm:p-8"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.34em] text-muted">
            Walletless checkout
          </p>
          <h2 className="mt-3 max-w-lg text-3xl font-semibold tracking-[-0.05em] text-ink">
            Pay now and let Starkzap handle the gas.
          </h2>
        </div>
        <div className="rounded-full border border-accent/20 bg-accent-soft px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-accent">
          One-time address on send
        </div>
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-[1.04fr_0.96fr]">
        <div className="rounded-[30px] border border-black/6 bg-[#fbfaf6] p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-muted">Recipient</p>
              <p className="mt-2 text-xl font-semibold text-ink">
                {paymentLink.recipientName}
              </p>
            </div>
            <div className="rounded-full border border-black/8 bg-white px-3 py-1 text-[11px] uppercase tracking-[0.28em] text-muted">
              Starknet
            </div>
          </div>

          <div className="mt-6 space-y-2">
            <label className="text-xs uppercase tracking-[0.28em] text-muted">
              Amount
            </label>
            {paymentLink.fixedAmount ? (
              <div className="rounded-[22px] border border-black/8 bg-white px-4 py-4 text-lg font-semibold text-ink">
                {formatAmount(paymentLink.fixedAmount)} {paymentLink.tokenSymbol}
              </div>
            ) : (
              <div className="flex items-center gap-3 rounded-[22px] border border-black/8 bg-white px-4 py-4 focus-within:border-accent/35">
                <span className="text-sm uppercase tracking-[0.28em] text-muted">
                  {paymentLink.tokenSymbol}
                </span>
                <input
                  inputMode="decimal"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  placeholder="0.001"
                  className="w-full bg-transparent text-lg font-semibold text-ink outline-none placeholder:text-muted/50"
                />
              </div>
            )}
          </div>

          {error ? (
            <div className="mt-4 rounded-[18px] border border-[#c53f3f]/20 bg-[#fff0ee] px-4 py-3 text-sm text-[#8c2e2e]">
              {error}
            </div>
          ) : null}

          <button
            type="button"
            onClick={handlePay}
            disabled={isSubmitting}
            className={cn(
              "mt-5 w-full rounded-full px-5 py-3.5 text-sm font-semibold shadow-soft transition",
              isSubmitting
                ? "cursor-wait bg-ink/30 text-white"
                : "bg-ink text-white hover:bg-black",
            )}
          >
            {isSubmitting ? "Processing stealth payment..." : "Pay now"}
          </button>

          <p className="mt-4 text-sm leading-6 text-muted">
            The sender stays walletless while the receiver gets a new one-time stealth
            address and encrypted note for this payment.
          </p>
        </div>

        <div className="flex h-full flex-col gap-4">
          <div className="rounded-[30px] border border-black/8 bg-white/80 p-5 shadow-soft">
            <p className="text-xs uppercase tracking-[0.28em] text-muted">
              What happens on pay
            </p>
            <div className="mt-4 space-y-3">
              {flowFacts.map((fact) => (
                <div
                  key={fact.label}
                  className="flex items-start justify-between gap-4 rounded-[18px] border border-black/6 bg-[#fbfaf6] px-4 py-3"
                >
                  <span className="text-sm font-medium text-ink">{fact.label}</span>
                  <span className="max-w-[14rem] text-right text-sm leading-6 text-muted">
                    {fact.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[30px] border border-white/8 bg-[linear-gradient(180deg,#111a19_0%,#0c1413_100%)] p-5 text-white shadow-soft">
            <p className="text-xs uppercase tracking-[0.28em] text-white/60">
              Sender view
            </p>
            <p className="mt-4 text-sm leading-6 text-white/78">
              No wallet connection is shown here. The page only asks for an amount and
              pushes the sponsored transaction through the backend payment flow.
            </p>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
