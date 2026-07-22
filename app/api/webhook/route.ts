import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  console.log("NICEPAY notification request received", request);

  let eventPayload: Record<string, unknown>;
  try {
    const formData = await request.formData();
    eventPayload = Object.fromEntries(formData.entries());
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid payload" },
      { status: 400 },
    );
  }

  return NextResponse.json(
    { ok: true, received: eventPayload, message: "NICEPAY notification received" },
    { status: 200 },
  );
}
