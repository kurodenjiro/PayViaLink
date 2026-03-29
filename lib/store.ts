import "server-only";

import { getConfiguredPaymentTokenSymbol, getStarknetNetworkLabel } from "@/lib/starknet-config";
import type {
  CreatePaymentLinkInput,
  PaymentLink,
  StealthPaymentRecord,
} from "@/lib/types";

type PaymentLinkRecord = Omit<PaymentLink, "paymentsCount">;

declare global {
  var __starkStealthLinks: Map<string, PaymentLinkRecord> | undefined;
  var __starkStealthPayments: Map<string, StealthPaymentRecord[]> | undefined;
}

const paymentLinks =
  globalThis.__starkStealthLinks ?? new Map<string, PaymentLinkRecord>();
const paymentRecords =
  globalThis.__starkStealthPayments ?? new Map<string, StealthPaymentRecord[]>();

if (!globalThis.__starkStealthLinks) {
  globalThis.__starkStealthLinks = paymentLinks;
}

if (!globalThis.__starkStealthPayments) {
  globalThis.__starkStealthPayments = paymentRecords;
}

function createPaymentLinkId() {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 10);
}

function getPaymentsCount(id: string) {
  return paymentRecords.get(id)?.length ?? 0;
}

function toPublicPaymentLink(record: PaymentLinkRecord): PaymentLink {
  return {
    ...record,
    paymentsCount: getPaymentsCount(record.id),
  };
}

export async function createPaymentLink(input: CreatePaymentLinkInput) {
  const id = createPaymentLinkId();

  const paymentLink: PaymentLinkRecord = {
    id,
    recipientName: input.recipientName.trim(),
    message: input.message?.trim() ?? "",
    fixedAmount: input.fixedAmount ?? null,
    tokenSymbol: getConfiguredPaymentTokenSymbol(),
    network: getStarknetNetworkLabel(),
    privacyMode: "pivy-style-meta-keys",
    recipientMetaViewPublicKey: input.recipientMetaViewPublicKey,
    recipientMetaSpendPublicKey: input.recipientMetaSpendPublicKey,
    createdAt: new Date().toISOString(),
  };

  paymentLinks.set(id, paymentLink);
  paymentRecords.set(id, []);

  return toPublicPaymentLink(paymentLink);
}

export function getPaymentLink(id: string) {
  const paymentLink = paymentLinks.get(id);
  return paymentLink ? toPublicPaymentLink(paymentLink) : undefined;
}

export function getPaymentLinkRecord(id: string) {
  return paymentLinks.get(id);
}

export function addStealthPaymentRecord(
  linkId: string,
  payment: Omit<StealthPaymentRecord, "id" | "createdAt" | "linkId">,
) {
  const existingPayments = paymentRecords.get(linkId);

  if (!existingPayments) {
    throw new Error("Payment link not found.");
  }

  const nextPayment: StealthPaymentRecord = {
    id: crypto.randomUUID().replace(/-/g, "").slice(0, 12),
    linkId,
    createdAt: new Date().toISOString(),
    ...payment,
  };

  paymentRecords.set(linkId, [nextPayment, ...existingPayments]);

  return nextPayment;
}

export function listStealthPaymentRecords(linkId: string) {
  return paymentRecords.get(linkId) ?? [];
}
