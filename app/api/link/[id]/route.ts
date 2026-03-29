import { NextResponse } from "next/server";

import { getPaymentLink } from "@/lib/store";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_: Request, context: RouteContext) {
  const { id } = await context.params;
  const paymentLink = getPaymentLink(id);

  if (!paymentLink) {
    return NextResponse.json({ error: "Link not found." }, { status: 404 });
  }

  return NextResponse.json(paymentLink);
}
