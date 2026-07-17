import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      ok: true,
      message: "This webhook endpoint expects a POST request with a JSON payload.",
    },
    { status: 200 }
  );
}

export async function POST(request: NextRequest) {
  let eventPayload: Record<string, unknown>;

  try {
    eventPayload = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid JSON payload" }, { status: 400 });
  }

  // const signature = request.headers.get("x-nicepay-signature");
  // Signature verification with NICEPAY secret should be added before trusting webhook body.
  // const isValidSignature = Boolean(signature);
  // if (!isValidSignature) {
  //   return NextResponse.json({ ok: false, message: "Invalid signature" }, { status: 401 });
  // }

  // This webhook (async confirmation from gateway), not the browser redirect,
  // is the source of truth for marking an order as paid in real systems.
  const normalizedWebhookEvent = {
    reference: eventPayload.reference,
    status: eventPayload.status,
    amount: eventPayload.amount,
    raw: eventPayload,
  };

  console.log("NICEPAY webhook received", normalizedWebhookEvent);

  return NextResponse.json({ ok: true, received: normalizedWebhookEvent }, { status: 200 });
}
