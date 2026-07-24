import { createHash } from "node:crypto";
import { Status } from "./types";

export function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export function parseAmount(value: string | undefined) {
  if (!value) {
    return 0;
  }

  const normalized = value.replace(/[^\d.-]/g, "");
  const parsed = Number.parseInt(normalized, 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function normalizeAmount(value: string | undefined) {
  if (!value) {
    return null;
  }

  const normalized = value.replace(/[^\d.-]/g, "");
  if (!normalized) {
    return null;
  }

  const parsed = Number.parseInt(normalized, 10);
  return Number.isFinite(parsed) ? String(parsed) : null;
}

export function buildNicepayTimestamp(date = new Date()) {
  return date
    .toISOString()
    .replace(/[-:T.]/g, "")
    .slice(0, 14);
}

export function buildMerchantToken(
  timestamp: string,
  iMid: string,
  referenceNo: string,
  amount: string | number,
  merchantKey: string,
) {
  return createHash("sha256")
    .update(`${timestamp}${iMid}${referenceNo}${amount}${merchantKey}`)
    .digest("hex");
}

export function resolveStatus(paymentStatus?: string | null) {
  if (paymentStatus === "0") {
    return "success";
  }

  if (paymentStatus) {
    return "failed";
  }

  return "pending";
}

export function statusUI(status: Status) {
  if (status === "success") {
    return {
      title: "Payment successful",
      tone: "text-[var(--success)]",
      detail: "NICEPAY confirmed that the transaction completed.",
    };
  }
  if (status === "failed") {
    return {
      title: "Payment failed",
      tone: "text-[var(--danger)]",
      detail: "The payment attempt was not completed.",
    };
  }
  return {
    title: "Payment pending",
    tone: "text-[var(--brand)]",
    detail: "The gateway has not resolved this transaction yet.",
  };
}