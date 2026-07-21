import "server-only";
import { buildCheckoutPayload } from "./payload";
import { NicepayRegistrationResponse, NicepayCheckoutResult } from "./types";
import { getCartLines } from "./cart";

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