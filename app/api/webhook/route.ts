import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const payload = await request.json();
  // const signature = request.headers.get("x-nicepay-signature");

  console.log("NICEPAY webhook received", payload);


  // TODO: verify signature with NICEPAY secret before trusting webhook body.
  // const isValidSignature = Boolean(signature);
  // if (!isValidSignature) {
  //   return NextResponse.json({ ok: false, message: "Invalid signature" }, { status: 401 });
  // }

  // This webhook (async confirmation from gateway), not the browser redirect,
  // is the source of truth for marking an order as paid in real systems.
  const normalizedEvent = {
    reference: payload?.reference,
    status: payload?.status,
    amount: payload?.amount,
    raw: payload,
  };

  console.log("NICEPAY webhook received", normalizedEvent);

  return NextResponse.json({ ok: true, received: normalizedEvent }, { status: 200 });
}
