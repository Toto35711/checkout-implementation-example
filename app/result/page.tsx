import { Status, GatewayStatusResponse } from "@/lib/types";
import Link from "next/link";
import { createHash } from "node:crypto";
import { getTransactionStatus } from "@/lib/gateway";

const iMid = process.env.NICEPAY_IMID as string;
const merchantKey = process.env.NICEPAY_MERCHANT_KEY as string;

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function parseAmount(value: string | undefined) {
  if (!value) {
    return 0;
  }

  const normalized = value.replace(/[^\d.-]/g, "");
  const parsed = Number.parseInt(normalized, 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

function normalizeAmount(value: string | undefined) {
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

function buildNicepayTimestamp(date = new Date()) {
  return date
    .toISOString()
    .replace(/[-:T.]/g, "")
    .slice(0, 14);
}

function buildMerchantToken(
  timestamp: string,
  iMid: string,
  referenceNo: string,
  amount: string,
  merchantKey: string,
) {
  return createHash("sha256")
    .update(`${timestamp}${iMid}${referenceNo}${amount}${merchantKey}`)
    .digest("hex");
}

function resolveStatus(paymentStatus?: string | null) {
  if (paymentStatus === "0") {
    return "success";
  }

  if (paymentStatus) {
    return "failed";
  }

  return "pending";
}

function statusUI(status: Status) {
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

export default async function ResultPage({
  searchParams,
}: Readonly<{
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}>) {
  const params = (await searchParams) ?? {};
  const reference = readParam(params.referenceNo);
  const tXid = readParam(params.tXid);
  const paymentStatus = readParam(params.status);
  const resultMsg = readParam(params.resultMsg);
  const amountRaw = readParam(params.amt);
  const amount = parseAmount(amountRaw);
  const normalizedAmount = normalizeAmount(amountRaw);
  const currency = readParam(params.currency) ?? "IDR";
  const description = readParam(params.description);
  const billingName = readParam(params.billingNm);
  const goodsName = readParam(params.goodsNm);
  const bankCode = readParam(params.bankCd);
  const accountNo = readParam(params.vacctNo);
  const transactionDate = readParam(params.transDt);
  const transactionTime = readParam(params.transTm);

  let status: Status = resolveStatus(paymentStatus);
  let message = resultMsg ?? "No gateway message was returned.";
  let verifiedTxId = tXid ?? undefined;
  let verifiedReference = reference ?? tXid ?? "N/A";
  let verifiedAmount = amount;

  if (tXid && reference && normalizedAmount) {
    try {
      const timeStamp = buildNicepayTimestamp();
      const merchantToken = buildMerchantToken(
        timeStamp,
        iMid,
        reference,
        normalizedAmount,
        merchantKey,
      );

      const inquiry = await getTransactionStatus({
        timeStamp,
        tXid,
        iMid,
        referenceNo: reference,
        amt: normalizedAmount,
        merchantToken,
      });

      const txMatches = !inquiry.tXid || inquiry.tXid === tXid;
      const refMatches = !inquiry.referenceNo || inquiry.referenceNo === reference;

      if (!txMatches || !refMatches) {
        status = "failed";
        message = "Transaction verification mismatch. Please contact support.";
      } else {
        status = resolveStatus(inquiry.status);
        message = inquiry.resultMsg ?? "Transaction state verified with NICEPAY.";
        verifiedTxId = inquiry.tXid ?? tXid;
        verifiedReference = inquiry.referenceNo ?? reference;
        verifiedAmount = parseAmount(inquiry.amt) || amount;
      }
    } catch (error) {
      status = "pending";
      message = error instanceof Error ? error.message : "Unable to verify payment status right now.";
    }
  } else if (status === "success") {
    // Do not trust redirect-only success without enough fields to re-check via inquiry.
    status = "pending";
    message = "We could not verify this transaction yet. Please refresh or contact support.";
  }

  const verified: GatewayStatusResponse = {
    reference: verifiedReference,
    status,
    amount: verifiedAmount,
    currency,
    message,
    tXid: verifiedTxId,
    transactionDate: transactionDate ?? undefined,
    transactionTime: transactionTime ?? undefined,
    description: description ?? undefined,
    billingName: billingName ?? undefined,
    goodsName: goodsName ?? undefined,
    bankCode: bankCode ?? undefined,
    accountNo: accountNo ?? undefined,
  };

  const ui = statusUI(verified.status);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-14">
      <section className="rounded-[var(--radius-xl)] border border-[var(--line)] bg-[var(--background-elevated)] p-6 shadow-[var(--shadow-soft)]">
        <p className="text-sm font-semibold tracking-[0.2em] text-[var(--muted)]">PAYMENT RESULT</p>
        <h1 className={`mt-2 text-3xl font-bold ${ui.tone}`}>{ui.title}</h1>
        <p className="mt-2 text-[var(--muted)]">{ui.detail}</p>
      </section>

      <section className="rounded-[var(--radius-xl)] border border-[var(--line)] bg-[#f7f9fc] p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-[var(--muted)]">Reference</p>
            <p className="text-lg font-semibold text-[var(--foreground)]">{verified.reference}</p>
          </div>
          <div>
            <p className="text-sm text-[var(--muted)]">Transaction ID</p>
            <p className="text-lg font-semibold text-[var(--foreground)]">{verified.tXid ?? "—"}</p>
          </div>
          <div>
            <p className="text-sm text-[var(--muted)]">Amount</p>
            <p className="text-lg font-semibold text-[var(--foreground)]">
              {verified.amount > 0
                ? new Intl.NumberFormat("id-ID", { style: "currency", currency: verified.currency || "IDR" }).format(verified.amount)
                : "—"}
            </p>
          </div>
          <div>
            <p className="text-sm text-[var(--muted)]">Status</p>
            <p className="text-lg font-semibold text-[var(--foreground)]">{verified.status}</p>
          </div>
        </div>
      </section>

      <Link href="/" className="text-sm font-semibold text-[var(--brand)]">
        Back to catalog
      </Link>
    </main>
  );
}
