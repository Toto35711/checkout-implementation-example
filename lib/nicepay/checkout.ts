import "server-only";

import { createHash } from "node:crypto";
import { getCartLines, NICEPAY_SELLERS } from "../demo-store";
import { CheckoutPayload } from "../types";
import { buildCheckoutPayload } from "../payload";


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

export async function createNicepayCheckoutResult(lines: ReturnType<typeof getCartLines>): Promise<NicepayCheckoutResult> {
  const registrationUrl = process.env.NICEPAY_REGISTRATION_URL as string;
  const registrationPayload = buildCheckoutPayload(lines);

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
    referenceNo: registrationPayload.referenceNo,
    response: registrationResponse,
  };
}