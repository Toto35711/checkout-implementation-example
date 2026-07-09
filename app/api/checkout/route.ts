import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";

function buildNicepayTimestamp(date = new Date()) {
  return date.toISOString().replace(/[-:T.]/g, "").slice(0, 14);
}

function buildMerchantToken(timestamp: string, iMid: string, referenceNo: string, amount: number, merchantKey: string) {
  return createHash("sha256")
    .update(`${timestamp}${iMid}${referenceNo}${amount}${merchantKey}`)
    .digest("hex");
}

type NicepayRegistrationResponse = {
  resultCd?: string;
  resultMsg?: string;
  tXid?: string;
  paymentURL?: string;
  redirectUrl?: string;
  url?: string;
};

export async function POST(request: NextRequest) {
  try {
    const { payload } = await request.json();
    if (typeof payload !== "string" || !payload) {
      return NextResponse.json({ ok: false, message: "Missing payload" }, { status: 400 });
    }

    const parsedPayload = JSON.parse(payload) as {
      amount: number;
      currency: string;
      items: Array<{ name: string; qty: number; unitPrice: number }>;
      customer: { name: string; email: string };
    };

    const iMid = process.env.NICEPAY_IMID;
    if (!iMid) {
      return NextResponse.json({ ok: false, message: "Missing NICEPAY_IMID" }, { status: 500 });
    }
    const merchantKey = process.env.NICEPAY_MERCHANT_KEY;
    if (!merchantKey) {
      return NextResponse.json({ ok: false, message: "Missing NICEPAY_MERCHANT_KEY" }, { status: 500 });
    }
    const registrationUrl = process.env.NICEPAY_REGISTRATION_URL;
    if (!registrationUrl) {
      return NextResponse.json({ ok: false, message: "Missing NICEPAY_REGISTRATION_URL" }, { status: 500 });
    }
    const timestamp = buildNicepayTimestamp();
    const referenceNo = `OrdNo-${timestamp}`;
    const amount = parsedPayload.amount;
    const merchantToken = buildMerchantToken(timestamp, iMid, referenceNo, amount, merchantKey);

    const registrationPayload = {
      timeStamp: timestamp,
      iMid,
      payMethod: "00",
      currency: parsedPayload.currency,
      amt: String(amount),
      referenceNo,
      callBackUrl: "https://pg.tototrapsilo.id/result",
      dbProcessUrl: "https://pg.tototrapsilo.id/api/webhook",
      goodsNm: parsedPayload.items.map((item) => item.name).join(", ") || "Cart items",
      billingNm: "Ilman Majid Abdul Qodir",
      billingPhone: "089501515444",
      billingEmail: "ilman.majid@nicepay.co.id",
      billingAddr: "Nicepay Company",
      billingCity: "Nicepay City",
      billingState: "toto.trapsilo@nicepay.co.id",
      billingPostCd: "12345",
      billingCountry: "Jakarta",
      deliveryNm: "email@merchant.com",
      deliveryPhone: "12345678",
      deliveryAddr: "Jalan Bukit Berbunga 22",
      deliveryCity: "Jakarta",
      deliveryState: "DKI Jakarta",
      deliveryPostCd: "12345",
      deliveryCountry: "Indonesia",
      description: "Makanan Khas Italia",
      merchantToken,
      userIP: "127.0.0.1",
      cartData: JSON.stringify({
        count: String(parsedPayload.items.length),
        item: parsedPayload.items.map((item) => ({
          img_url: "",
          goods_name: item.name,
          goods_detail: item.name,
          goods_amt: String(item.unitPrice * item.qty),
          goods_quantity: String(item.qty),
        })),
      }),
      sellers: JSON.stringify([
        {
          sellersId: "SEL123",
          sellersNm: "Sellers 1",
          sellersEmail: "sellers@test.com",
          sellersAddress: {
            sellerNm: "Sellers",
            sellerLastNm: "1",
            sellerAddr: "jalan berbangsa 1",
            sellerCity: "Jakarta Barat",
            sellerPostCd: "12344",
            sellerPhone: "08123456789",
            sellerCountry: "ID",
          },
        },
      ]),
      mitraCd: "",
      msId: "",
      msFee: "",
      msFeeType: "",
      escrowCl: "",
    };

    console.log("NICEPAY registration request", {
      url: registrationUrl,
      iMid,
      referenceNo,
      amount: parsedPayload.amount,
    });

    console.log("NICEPAY registration payload", JSON.stringify(registrationPayload));

    const response = await fetch(registrationUrl, {
      method: "POST",
      cache: "no-store",
      headers: {
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify(registrationPayload),
    });

    const responseText = await response.text();
    console.log("NICEPAY registration response", response.status, responseText);

    let registrationResponse: NicepayRegistrationResponse | { raw: string };
    try {
      registrationResponse = (responseText ? JSON.parse(responseText) : {}) as NicepayRegistrationResponse;
    } catch {
      registrationResponse = { raw: responseText };
    }

    if (!response.ok) {
      return NextResponse.json({ ok: false, error: registrationResponse }, { status: response.status });
    }

    if ("raw" in registrationResponse) {
      return NextResponse.json(
        { ok: false, message: "Invalid JSON response from NICEPAY", error: registrationResponse.raw },
        { status: 502 },
      );
    }

    if (registrationResponse.resultCd !== "0000") {
      return NextResponse.json(
        {
          ok: false,
          message: registrationResponse.resultMsg ?? "NICEPAY registration failed",
          error: registrationResponse,
        },
        { status: 502 },
      );
    }

    const paymentUrl = registrationResponse.paymentURL;
    const tXid = registrationResponse.tXid;
    const redirectUrl =
      paymentUrl && tXid
        ? `${paymentUrl}?tXid=${encodeURIComponent(tXid)}`
        : registrationResponse.redirectUrl ?? registrationResponse.url ?? null;

    if (!redirectUrl) {
      return NextResponse.json(
        { ok: false, message: "NICEPAY response missing payment URL", error: registrationResponse },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true, redirectUrl, referenceNo, response: registrationResponse });
  } catch (error) {
    console.error("NICEPAY checkout route failed", error);
    return NextResponse.json({ ok: false, message: "Checkout failed" }, { status: 500 });
  }
}
