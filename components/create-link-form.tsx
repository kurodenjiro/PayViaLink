"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useState } from "react";

import { QRCodeCard } from "@/components/qr-code";
import { deriveMetaKeys, generateRecoverySecret } from "@/lib/stealth";
import type { PaymentLink } from "@/lib/types";
import { cn, formatAmount } from "@/lib/utils";

type CreatedLinkResponse = {
  link: string;
  paymentLink: PaymentLink;
};

const createdItems = [
  {
    label: "Public pay page",
    value: "Shareable",
  },
  {
    label: "Recovery secret",
    value: "Private",
  },
  {
    label: "Receiver vault",
    value: "Claim view",
  },
];

export function CreateLinkForm() {
  const [recipientName, setRecipientName] = useState("");
  const [message, setMessage] = useState("");
  const [fixedAmount, setFixedAmount] = useState("");
  const [privacyPin, setPrivacyPin] = useState("");
  const [createdLink, setCreatedLink] = useState<CreatedLinkResponse | null>(null);
  const [recoverySecret, setRecoverySecret] = useState<string | null>(null);
  const [copied, setCopied] = useState<"link" | "secret" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const previewAmount = fixedAmount.trim();
  const previewToken = createdLink?.paymentLink.tokenSymbol ?? "WBTC";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const nextRecoverySecret = generateRecoverySecret();
      const metaKeys = await deriveMetaKeys({
        recoverySecret: nextRecoverySecret,
        pin: privacyPin,
      });

      const response = await fetch("/api/create-link", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          recipientName,
          message,
          fixedAmount,
          recipientMetaViewPublicKey: metaKeys.metaViewPublicKey,
          recipientMetaSpendPublicKey: metaKeys.metaSpendPublicKey,
        }),
      });

      const data = (await response.json()) as CreatedLinkResponse & { error?: string };

      if (!response.ok) {
        throw new Error(data.error || "Unable to create link.");
      }

      setCreatedLink(data);
      setRecoverySecret(nextRecoverySecret);
    } catch (submitError) {
      const nextError =
        submitError instanceof Error ? submitError.message : "Unable to create link.";
      setError(nextError);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCopy(value: string, type: "link" | "secret") {
    await navigator.clipboard.writeText(value);
    setCopied(type);
    window.setTimeout(() => setCopied(null), 1800);
  }

  function handleReset() {
    setCreatedLink(null);
    setRecoverySecret(null);
    setCopied(null);
    setError(null);
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 26 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: "easeOut" }}
      className="panel relative overflow-hidden rounded-[42px] border border-white/60 p-4 shadow-float sm:p-5"
    >
      <div className="pointer-events-none absolute inset-x-6 top-0 h-32 rounded-b-[36px] bg-gradient-to-b from-white/45 to-transparent" />

      <div className="relative grid gap-4">
        <div className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
          <div className="rounded-[36px] border border-white/8 bg-[linear-gradient(180deg,#111a19_0%,#0c1413_100%)] p-6 text-white shadow-float sm:p-7">
            <div className="mb-8 flex items-start justify-between gap-4">
              <div className="max-w-sm">
                <p className="text-xs uppercase tracking-[0.34em] text-white/60">
                  Create a stealth pay page
                </p>
                <h2 className="mt-3 text-[2.35rem] font-semibold leading-[0.98] tracking-[-0.06em]">
                  Public pay page for senders. Private recovery material for the
                  receiver.
                </h2>
              </div>
              <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] uppercase tracking-[0.3em] text-white/70">
                MVP
              </div>
            </div>

            <div className="mb-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-[24px] border border-white/10 bg-white/5 px-4 py-4">
                <p className="text-[11px] uppercase tracking-[0.28em] text-white/45">
                  Receiver side
                </p>
                <p className="mt-2 text-sm leading-6 text-white/80">
                  Recovery material stays local and later unlocks stealth claims.
                </p>
              </div>
              <div className="rounded-[24px] border border-white/10 bg-white/5 px-4 py-4">
                <p className="text-[11px] uppercase tracking-[0.28em] text-white/45">
                  Sender side
                </p>
                <p className="mt-2 text-sm leading-6 text-white/80">
                  The public pay page stays simple while Starkzap handles gas
                  sponsorship.
                </p>
              </div>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <label className="block">
                <span className="mb-2 block text-sm text-white/70">Recipient name</span>
                <input
                  required
                  value={recipientName}
                  onChange={(event) => setRecipientName(event.target.value)}
                  placeholder="Sora Coffee"
                  className="w-full rounded-[20px] border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-white/35 focus:border-accent/70 focus:bg-white/10"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm text-white/70">Message</span>
                <textarea
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  rows={4}
                  maxLength={160}
                  placeholder="Stealth settlement for the design sprint."
                  className="w-full resize-none rounded-[20px] border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-white/35 focus:border-accent/70 focus:bg-white/10"
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-sm text-white/70">
                    Fixed amount <span className="text-white/40">(optional)</span>
                  </span>
                  <div className="flex items-center gap-3 rounded-[20px] border border-white/10 bg-white/5 px-4 py-3 focus-within:border-accent/70 focus-within:bg-white/10">
                    <span className="text-sm uppercase tracking-[0.28em] text-white/50">
                      {previewToken}
                    </span>
                    <input
                      inputMode="decimal"
                      value={fixedAmount}
                      onChange={(event) => setFixedAmount(event.target.value)}
                      placeholder="0.001"
                      className="w-full bg-transparent text-white outline-none placeholder:text-white/35"
                    />
                  </div>
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm text-white/70">
                    Privacy PIN <span className="text-white/40">(recommended)</span>
                  </span>
                  <input
                    value={privacyPin}
                    onChange={(event) => setPrivacyPin(event.target.value)}
                    placeholder="optional extra lock"
                    className="w-full rounded-[20px] border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-white/35 focus:border-accent/70 focus:bg-white/10"
                  />
                </label>
              </div>

              {error ? (
                <div className="rounded-[18px] border border-[#ff6b6b]/30 bg-[#ff6b6b]/12 px-4 py-3 text-sm text-[#ffd8d8]">
                  {error}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={isSubmitting}
                className={cn(
                  "flex w-full items-center justify-center rounded-full px-5 py-3.5 text-sm font-semibold shadow-soft transition",
                  isSubmitting
                    ? "cursor-wait bg-white/12 text-white/60"
                    : "bg-accent text-[#041311] hover:bg-[#44d6b1]",
                )}
              >
                {isSubmitting ? "Minting stealth link..." : "Create stealth pay page"}
              </button>
            </form>
          </div>

          <div className="flex h-full flex-col gap-4">
            <div className="rounded-[36px] border border-black/8 bg-white/86 p-5 shadow-soft sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-muted">
                  Public pay page preview
                </p>
                <div className="rounded-full border border-black/8 bg-[#fbfaf6] px-3 py-1 text-[11px] uppercase tracking-[0.28em] text-muted">
                  Sender sees this
                </div>
              </div>

              <div className="mt-5 rounded-[32px] border border-black/6 bg-paper p-5 shadow-soft">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-muted">Recipient</p>
                    <p className="mt-2 text-[2rem] font-semibold leading-[1] tracking-[-0.05em] text-ink">
                      {recipientName.trim() || "Recipient name"}
                    </p>
                  </div>
                  <div className="rounded-full border border-black/8 bg-white px-3 py-1 text-[11px] uppercase tracking-[0.28em] text-muted">
                    Starknet
                  </div>
                </div>

                <p className="mt-5 max-w-sm text-sm leading-6 text-muted">
                  {message.trim() || "Optional note visible on the public pay page."}
                </p>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-[22px] border border-black/6 bg-white px-4 py-4">
                    <p className="text-xs uppercase tracking-[0.28em] text-muted">
                      Amount
                    </p>
                    <p className="mt-2 text-lg font-semibold text-ink">
                      {previewAmount
                        ? `${formatAmount(previewAmount)} ${previewToken}`
                        : "Sender chooses"}
                    </p>
                  </div>
                  <div className="rounded-[22px] border border-black/6 bg-white px-4 py-4">
                    <p className="text-xs uppercase tracking-[0.28em] text-muted">
                      Privacy
                    </p>
                    <p className="mt-2 text-lg font-semibold text-ink">
                      New address on payment
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
              <div className="rounded-[30px] border border-black/8 bg-[#fbfaf6] p-5 shadow-soft">
                <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-muted">
                  What gets created
                </p>
                <div className="mt-4 space-y-3">
                  {createdItems.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between rounded-[18px] border border-black/6 bg-white px-4 py-3 text-sm text-ink"
                    >
                      <span>{item.label}</span>
                      <span className="text-xs uppercase tracking-[0.28em] text-muted">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[30px] border border-dashed border-black/10 bg-white/70 p-5 shadow-soft">
                <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-muted">
                  Privacy note
                </p>
                <p className="mt-4 text-sm leading-6 text-muted">
                  Creating a page generates local recovery material, derives recipient
                  meta keys in the browser, and sends only the public keys to the
                  server.
                </p>
                <div className="mt-4 rounded-[18px] border border-accent/15 bg-accent-soft px-4 py-3 text-sm text-ink">
                  Save the recovery secret immediately. This MVP does not store it for
                  you.
                </div>
              </div>
            </div>
          </div>
        </div>

        {createdLink && recoverySecret ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="rounded-[36px] border border-accent/15 bg-accent-soft p-5 shadow-soft sm:p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">
                  Link ready
                </p>
                <p className="mt-2 max-w-xl text-2xl font-semibold tracking-[-0.04em] text-ink">
                  Save the recovery secret before you share the pay page.
                </p>
                <p className="mt-3 max-w-xl text-sm leading-6 text-muted">
                  The receiver will need this exact secret later to unlock encrypted
                  stealth payment notes and derive matching one-time keys.
                </p>
              </div>
              <div className="rounded-full border border-accent/15 bg-white px-3 py-1 text-[11px] uppercase tracking-[0.28em] text-accent">
                Never stored on server
              </div>
            </div>

            <div className="mt-5 grid gap-4 xl:grid-cols-[1.05fr_0.95fr_220px]">
              <div className="rounded-[24px] border border-black/6 bg-white px-4 py-4">
                <p className="text-[11px] uppercase tracking-[0.28em] text-muted">
                  Public pay link
                </p>
                <p className="mt-2 break-all font-mono text-sm text-ink">
                  {createdLink.link}
                </p>
              </div>

              <div className="rounded-[24px] border border-black/6 bg-[#101817] px-4 py-4 text-white">
                <p className="text-[11px] uppercase tracking-[0.28em] text-white/55">
                  Recovery secret
                </p>
                <p className="mt-2 break-all font-mono text-sm">{recoverySecret}</p>
              </div>

              <div className="rounded-[24px] border border-black/6 bg-white/70 p-3">
                <QRCodeCard value={createdLink.link} />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => handleCopy(createdLink.link, "link")}
                className="rounded-full bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-black"
              >
                {copied === "link" ? "Copied link" : "Copy link"}
              </button>
              <button
                type="button"
                onClick={() => handleCopy(recoverySecret, "secret")}
                className="rounded-full border border-black/8 px-4 py-3 text-sm font-semibold text-ink transition hover:border-accent/25 hover:bg-white"
              >
                {copied === "secret" ? "Copied secret" : "Copy recovery secret"}
              </button>
              <Link
                href={`/pay/${createdLink.paymentLink.id}`}
                className="rounded-full border border-black/8 px-4 py-3 text-sm font-medium text-ink transition hover:border-accent/25 hover:bg-white"
              >
                Open pay page
              </Link>
              <Link
                href={`/claim/${createdLink.paymentLink.id}`}
                className="rounded-full border border-black/8 px-4 py-3 text-sm font-medium text-ink transition hover:border-accent/25 hover:bg-white"
              >
                Open receiver vault
              </Link>
              <button
                type="button"
                onClick={handleReset}
                className="rounded-full border border-black/8 px-4 py-3 text-sm font-medium text-muted transition hover:border-black/15 hover:text-ink"
              >
                Create another link
              </button>
            </div>
          </motion.div>
        ) : null}
      </div>
    </motion.section>
  );
}
