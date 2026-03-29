import { NextResponse } from "next/server";

import { createPaymentLink } from "@/lib/store";
import { normalizeAmount } from "@/lib/utils";

export const dynamic = "force-dynamic";

type CreateLinkRequest = {
  recipientName?: string;
  message?: string;
  fixedAmount?: string;
  recipientMetaViewPublicKey?: string;
  recipientMetaSpendPublicKey?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateLinkRequest;
    const recipientName = body.recipientName?.trim();
    const message = body.message?.trim() ?? "";
    const fixedAmountValue = normalizeAmount(body.fixedAmount);
    const recipientMetaViewPublicKey = body.recipientMetaViewPublicKey?.trim();
    const recipientMetaSpendPublicKey = body.recipientMetaSpendPublicKey?.trim();

    if (!recipientName) {
      return NextResponse.json(
        { error: "Recipient name is required." },
        { status: 400 },
      );
    }

    if (message.length > 160) {
      return NextResponse.json(
        { error: "Message must be 160 characters or fewer." },
        { status: 400 },
      );
    }

    if (body.fixedAmount && !fixedAmountValue) {
      return NextResponse.json(
        { error: "Fixed amount must be a positive number." },
        { status: 400 },
      );
    }

    if (!recipientMetaViewPublicKey || !recipientMetaSpendPublicKey) {
      return NextResponse.json(
        { error: "Recipient meta keys are required." },
        { status: 400 },
      );
    }

    const paymentLink = await createPaymentLink({
      recipientName,
      message,
      fixedAmount: fixedAmountValue,
      recipientMetaViewPublicKey,
      recipientMetaSpendPublicKey,
    });

    const link = new URL(`/pay/${paymentLink.id}`, request.url).toString();

    return NextResponse.json({
      link,
      paymentLink,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Unable to create payment link.",
      },
      { status: 500 },
    );
  }
}
