"use client";

import { motion } from "framer-motion";
import { useState } from "react";

import { deriveMetaKeys, deriveStealthClaim } from "@/lib/stealth";
import type {
  DerivedStealthClaim,
  PaymentLink,
  StealthPaymentRecord,
} from "@/lib/types";
import { cn, formatAmount } from "@/lib/utils";

type ClaimAccessPanelProps = {
  paymentLink: PaymentLink;
  payments: StealthPaymentRecord[];
};

const howItWorks = [
  "The server stores only your public meta keys and encrypted payment records.",
  "Your recovery secret and optional PIN recreate the same meta keys locally.",
  "Each decrypted note reveals the one-time stealth address and matching private key.",
];

export function ClaimAccessPanel({
  paymentLink,
  payments,
}: ClaimAccessPanelProps) {
  const [recoverySecret, setRecoverySecret] = useState("");
  const [pin, setPin] = useState("");
  const [claims, setClaims] = useState<DerivedStealthClaim[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isUnlocking, setIsUnlocking] = useState(false);

  async function handleUnlock() {
    setError(null);
    setIsUnlocking(true);

    try {
      const metaKeys = await deriveMetaKeys({
        recoverySecret,
        pin,
      });

      if (
        metaKeys.metaViewPublicKey !== paymentLink.recipientMetaViewPublicKey ||
        metaKeys.metaSpendPublicKey !== paymentLink.recipientMetaSpendPublicKey
      ) {
        throw new Error("This recovery secret does not match the recipient meta keys.");
      }

      const nextClaims = await Promise.all(
        payments.map((payment) =>
          deriveStealthClaim({
            metaViewPrivateKey: metaKeys.metaViewPrivateKey,
            metaSpendPrivateKey: metaKeys.metaSpendPrivateKey,
            ephemeralPublicKey: payment.ephemeralPublicKey,
            encryptedPayload: payment.encryptedNote,
          }),
        ),
      );

      setClaims(nextClaims);
    } catch (unlockError) {
      setClaims([]);
      setError(
        unlockError instanceof Error
          ? unlockError.message
          : "Unable to unlock stealth payments.",
      );
    } finally {
      setIsUnlocking(false);
    }
  }

  async function handleCopyPrivateKey(privateKey: string) {
    await navigator.clipboard.writeText(privateKey);
    setCopiedKey(privateKey);
    window.setTimeout(() => setCopiedKey(null), 1800);
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="panel rounded-[36px] p-6 shadow-float sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.34em] text-muted">
            Receiver unlock
          </p>
          <h2 className="mt-3 max-w-xl text-3xl font-semibold tracking-[-0.05em] text-ink">
            Derive stealth claims locally from your recovery secret.
          </h2>
        </div>
        <div className="rounded-full border border-accent/20 bg-accent-soft px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-accent">
          PIVY-style demo
        </div>
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-[1.02fr_0.98fr]">
        <div className="rounded-[30px] border border-white/8 bg-[linear-gradient(180deg,#111a19_0%,#0c1413_100%)] p-5 text-white shadow-soft">
          <label className="block">
            <span className="mb-2 block text-sm text-white/70">Recovery secret</span>
            <input
              value={recoverySecret}
              onChange={(event) => setRecoverySecret(event.target.value)}
              placeholder="paste the secret shown when you created the link"
              className="w-full rounded-[20px] border border-white/10 bg-white/5 px-4 py-3 text-white outline-none placeholder:text-white/35 focus:border-accent/70 focus:bg-white/10"
            />
          </label>

          <label className="mt-4 block">
            <span className="mb-2 block text-sm text-white/70">
              Privacy PIN <span className="text-white/35">(optional)</span>
            </span>
            <input
              value={pin}
              onChange={(event) => setPin(event.target.value)}
              placeholder="same PIN used at link creation"
              className="w-full rounded-[20px] border border-white/10 bg-white/5 px-4 py-3 text-white outline-none placeholder:text-white/35 focus:border-accent/70 focus:bg-white/10"
            />
          </label>

          {error ? (
            <div className="mt-4 rounded-[18px] border border-[#ff6b6b]/30 bg-[#ff6b6b]/12 px-4 py-3 text-sm text-[#ffd8d8]">
              {error}
            </div>
          ) : null}

          <button
            type="button"
            onClick={handleUnlock}
            disabled={isUnlocking}
            className={cn(
              "mt-5 w-full rounded-full px-5 py-3.5 text-sm font-semibold shadow-soft transition",
              isUnlocking
                ? "cursor-wait bg-white/12 text-white/60"
                : "bg-accent text-[#041311] hover:bg-[#44d6b1]",
            )}
          >
            {isUnlocking ? "Unlocking stealth notes..." : "Unlock payments"}
          </button>

          <p className="mt-4 text-sm leading-6 text-white/75">
            This browser recreates the recipient meta keys locally, decrypts incoming
            notes, and derives one-time claim keys without sending the recovery secret
            back to the server.
          </p>
        </div>

        <div className="flex h-full flex-col gap-4">
          <div className="rounded-[30px] border border-black/8 bg-white/80 p-5 shadow-soft">
            <p className="text-xs uppercase tracking-[0.28em] text-muted">How this works</p>
            <div className="mt-4 space-y-3">
              {howItWorks.map((item, index) => (
                <div
                  key={item}
                  className="flex gap-3 rounded-[18px] border border-black/6 bg-[#fbfaf6] px-4 py-3"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-black/8 bg-white text-xs font-semibold text-ink">
                    0{index + 1}
                  </div>
                  <p className="text-sm leading-6 text-muted">{item}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[30px] border border-accent/20 bg-accent-soft p-5 shadow-soft">
            <p className="text-xs uppercase tracking-[0.28em] text-accent">
              Export model
            </p>
            <p className="mt-4 text-sm leading-6 text-muted">
              For this MVP, you can reveal and export each derived stealth private key,
              then import or sweep funds with your Starknet tooling of choice.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-[30px] border border-black/8 bg-[#fbfaf6] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-muted">Link activity</p>
            <p className="mt-2 text-2xl font-semibold text-ink">
              {payments.length} stealth payment{payments.length === 1 ? "" : "s"}
            </p>
          </div>
          <div className="rounded-full border border-black/8 bg-white px-3 py-1 text-[11px] uppercase tracking-[0.28em] text-muted">
            {paymentLink.tokenSymbol} · {paymentLink.network}
          </div>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {claims.length === 0 ? (
          <div className="rounded-[28px] border border-dashed border-black/10 bg-white/55 p-5 text-sm leading-6 text-muted">
            Unlock the link with the original recovery secret to view the encrypted
            payments and derive the one-time stealth keys.
          </div>
        ) : (
          claims.map((claim) => {
            const isVisible = revealed[claim.txHash] ?? false;

            return (
              <div
                key={claim.txHash}
                className="rounded-[30px] border border-black/8 bg-white/82 p-5 shadow-soft"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.28em] text-muted">
                      Claimable stealth payment
                    </p>
                    <p className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-ink">
                      {formatAmount(claim.amount)} {claim.tokenSymbol}
                    </p>
                    <p className="mt-2 text-sm text-muted">
                      Paid on {new Date(claim.paidAt).toLocaleString()}
                    </p>
                  </div>
                  <a
                    href={claim.explorerUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-black/8 px-4 py-2 text-sm font-medium text-ink transition hover:border-accent/25 hover:bg-white"
                  >
                    View tx
                  </a>
                </div>

                <div className="mt-5 grid gap-4 lg:grid-cols-2">
                  <div className="rounded-[22px] border border-black/6 bg-[#fbfaf6] p-4">
                    <p className="text-xs uppercase tracking-[0.28em] text-muted">
                      Stealth address
                    </p>
                    <p className="mt-2 break-all font-mono text-sm text-ink">
                      {claim.stealthAddress}
                    </p>
                  </div>
                  <div className="rounded-[22px] border border-black/6 bg-[#fbfaf6] p-4">
                    <p className="text-xs uppercase tracking-[0.28em] text-muted">
                      Derived stealth key
                    </p>
                    <p className="mt-2 break-all font-mono text-sm text-ink">
                      {isVisible ? claim.stealthPrivateKey : "••••••••••••••••••••••••••••••"}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setRevealed((current) => ({
                        ...current,
                        [claim.txHash]: !current[claim.txHash],
                      }))
                    }
                    className="rounded-full border border-black/8 px-4 py-2 text-sm font-medium text-ink transition hover:border-accent/25 hover:bg-white"
                  >
                    {isVisible ? "Hide key" : "Reveal key"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyPrivateKey(claim.stealthPrivateKey)}
                    className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:bg-black"
                  >
                    {copiedKey === claim.stealthPrivateKey ? "Copied" : "Copy key"}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </motion.section>
  );
}
