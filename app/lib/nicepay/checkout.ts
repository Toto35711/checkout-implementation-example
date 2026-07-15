import "server-only";

import { createHash } from "node:crypto";
import type { CheckoutPayload } from "../demo-store";
import { NICEPAY_SELLERS, resolveStoreUrls } from "./config";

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

function normalizeCustomerFields(payload: CheckoutPayload) {
  const billing = payload.customer.billingAddress;
  const delivery = payload.customer.deliveryAddress;

  return {
    billingNm: payload.customer.name,
    billingPhone: payload.customer.phone,
    billingEmail: payload.customer.email,
    billingAddr: billing.address,
    billingCity: billing.city,
    billingState: billing.state,
    billingPostCd: billing.postCode,
    billingCountry: billing.country,
    deliveryNm: payload.customer.name,
    deliveryPhone: payload.customer.phone,
    deliveryAddr: delivery.address,
    deliveryCity: delivery.city,
    deliveryState: delivery.state,
    deliveryPostCd: delivery.postCode,
    deliveryCountry: delivery.country,
  };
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
  const customerFields = normalizeCustomerFields(payload);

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
    ...customerFields,
    description: `Order ${referenceNo}`,
    merchantToken,
    userIP: "127.0.0.1",
    cartData: buildCartData(payload),
    sellers: JSON.stringify(NICEPAY_SELLERS),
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