import "server-only";

import { createHash } from "node:crypto";
import type { CheckoutPayload } from "../demo-store";
import { NICEPAY_MERCHANT_PROFILE, resolveStoreUrls } from "../nicepay";

export type NicepayRegistrationResponse = {
  resultCd?: string;
  resultMsg?: string;
  tXid?: string;
  paymentURL?: string;
  redirectUrl?: string;
  url?: string;
};

export type NicepayCheckoutResult = {
  redirectUrl: string;
  referenceNo: string;
  response: NicepayRegistrationResponse;
};

function buildNicepayTimestamp(date = new Date()) {
  return date.toISOString().replace(/[-:T.]/g, "").slice(0, 14);
}

function buildMerchantToken(timestamp: string, iMid: string, referenceNo: string, amount: number, merchantKey: string) {
  return createHash("sha256").update(`${timestamp}${iMid}${referenceNo}${amount}${merchantKey}`).digest("hex");
}

function buildCartData(payload: CheckoutPayload) {
  return JSON.stringify({
    count: String(payload.items.length),
    item: payload.items.map((item) => ({
      img_url: item.imageSrc ?? "",
      goods_name: item.name,
      goods_detail: item.name,
      goods_amt: String(item.unitPrice),
      goods_quantity: String(item.qty),
    })),
  });
}

function normalizeRedirectUrl(response: NicepayRegistrationResponse) {
  const paymentUrl = response.paymentURL;
  const tXid = response.tXid;

  if (paymentUrl && tXid) {
    return `${paymentUrl}?tXid=${encodeURIComponent(tXid)}`;
  }

  return response.redirectUrl ?? response.url ?? null;
}

function parseRegistrationResponse(responseText: string) {
  try {
    return responseText ? (JSON.parse(responseText) as NicepayRegistrationResponse) : {};
  } catch {
    return { raw: responseText };
  }
}

export async function createNicepayCheckoutResult(payload: CheckoutPayload): Promise<NicepayCheckoutResult> {
  const iMid = process.env.NICEPAY_IMID ?? "IONPAYTEST";
  const merchantKey = process.env.NICEPAY_MERCHANT_KEY;
  if (!merchantKey) {
    throw new Error("Missing NICEPAY_MERCHANT_KEY");
  }

  const registrationUrl =
    process.env.NICEPAY_REGISTRATION_URL ?? "https://dev.nicepay.co.id/nicepay/redirect/v2/registration";
  const timestamp = buildNicepayTimestamp();
  const referenceNo = payload.orderReference;
  const merchantToken = buildMerchantToken(timestamp, iMid, referenceNo, payload.amount, merchantKey);
  const { callBackUrl, dbProcessUrl } = resolveStoreUrls();

  const registrationPayload = {
    timeStamp: timestamp,
    iMid,
    payMethod: "00",
    currency: payload.currency,
    amt: String(payload.amount),
    referenceNo,
    callBackUrl,
    dbProcessUrl,
    goodsNm: payload.items.map((item) => item.name).join(", ") || "Cart items",
    billingNm: NICEPAY_MERCHANT_PROFILE.billing.name,
    billingPhone: NICEPAY_MERCHANT_PROFILE.billing.phone,
    billingEmail: NICEPAY_MERCHANT_PROFILE.billing.email,
    billingAddr: NICEPAY_MERCHANT_PROFILE.billing.address,
    billingCity: NICEPAY_MERCHANT_PROFILE.billing.city,
    billingState: NICEPAY_MERCHANT_PROFILE.billing.state,
    billingPostCd: NICEPAY_MERCHANT_PROFILE.billing.postCode,
    billingCountry: NICEPAY_MERCHANT_PROFILE.billing.country,
    deliveryNm: NICEPAY_MERCHANT_PROFILE.delivery.name,
    deliveryPhone: NICEPAY_MERCHANT_PROFILE.delivery.phone,
    deliveryAddr: NICEPAY_MERCHANT_PROFILE.delivery.address,
    deliveryCity: NICEPAY_MERCHANT_PROFILE.delivery.city,
    deliveryState: NICEPAY_MERCHANT_PROFILE.delivery.state,
    deliveryPostCd: NICEPAY_MERCHANT_PROFILE.delivery.postCode,
    deliveryCountry: NICEPAY_MERCHANT_PROFILE.delivery.country,
    description: `Order ${referenceNo}`,
    merchantToken,
    userIP: "127.0.0.1",
    cartData: buildCartData(payload),
    sellers: JSON.stringify(NICEPAY_MERCHANT_PROFILE.sellers),
    mitraCd: "",
    msId: "",
    msFee: "",
    msFeeType: "",
    escrowCl: "",
  };

  console.log("NICEPAY registration request", {
    url: registrationUrl,
    referenceNo,
    amount: payload.amount,
  });

  console.log("NICEPAY registration payload", registrationPayload);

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

  const registrationResponse = parseRegistrationResponse(responseText);

  if (!response.ok) {
    throw new Error(
      typeof registrationResponse === "object" && registrationResponse && "resultMsg" in registrationResponse
        ? String(registrationResponse.resultMsg ?? "NICEPAY registration failed")
        : "NICEPAY registration failed",
    );
  }

  if ("raw" in registrationResponse) {
    throw new Error("Invalid JSON response from NICEPAY");
  }

  if (registrationResponse.resultCd !== "0000") {
    throw new Error(registrationResponse.resultMsg ?? "NICEPAY registration failed");
  }

  const redirectUrl = normalizeRedirectUrl(registrationResponse);
  if (!redirectUrl) {
    throw new Error("NICEPAY response missing payment URL");
  }

  return {
    redirectUrl,
    referenceNo,
    response: registrationResponse,
  };
}