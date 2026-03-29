import { NextResponse } from "next/server";

import { encryptStealthPaymentNote } from "@/lib/stealth";
import { deriveStarknetStealthReceiver } from "@/lib/stealth-server";
import { addStealthPaymentRecord, getPaymentLinkRecord } from "@/lib/store";
import { createSession, sendPayment } from "@/lib/starkzap";
import { normalizeAmount } from "@/lib/utils";

export const dynamic = "force-dynamic";

type PaymentRequest = {
  paymentLinkId?: string;
  amount?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as PaymentRequest;
    const paymentLinkId = body.paymentLinkId?.trim();

    if (!paymentLinkId) {
      return NextResponse.json(
        { error: "Payment link id is required." },
        { status: 400 },
      );
    }

    const paymentLink = getPaymentLinkRecord(paymentLinkId);

    if (!paymentLink) {
      return NextResponse.json({ error: "Link not found." }, { status: 404 });
    }

    const amount = paymentLink.fixedAmount ?? normalizeAmount(body.amount);

    if (!amount) {
      return NextResponse.json(
        { error: "Amount must be a positive number." },
        { status: 400 },
      );
    }

    const stealthReceiver = await deriveStarknetStealthReceiver({
      recipientMetaViewPublicKey: paymentLink.recipientMetaViewPublicKey,
      recipientMetaSpendPublicKey: paymentLink.recipientMetaSpendPublicKey,
    });
    const session = await createSession();
    const payment = await sendPayment({
      to: stealthReceiver.stealthAddress,
      amount,
      sessionId: session.id,
    });
    const paidAt = new Date().toISOString();
    const encryptedNote = await encryptStealthPaymentNote(
      {
        amount,
        tokenSymbol: payment.tokenSymbol,
        network: payment.network,
        txHash: payment.txHash,
        explorerUrl: payment.explorerUrl,
        stealthAddress: stealthReceiver.stealthAddress,
        stealthPublicKey: stealthReceiver.stealthStarkKey,
        paidAt,
      },
      stealthReceiver.sharedSecret,
    );

    addStealthPaymentRecord(paymentLink.id, {
      ephemeralPublicKey: stealthReceiver.ephemeralPublicKey,
      encryptedNote,
    });

    return NextResponse.json({
      session,
      payment: {
        ...payment,
        stealthAddress: stealthReceiver.stealthAddress,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to process payment.",
      },
      { status: 500 },
    );
  }
}
