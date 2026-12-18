import { Status, GatewayStatusResponse } from "@/lib/types";
import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import type { PayMethodCode } from "@/lib/types";
import { getTransactionStatus } from "@/lib/gateway";
import { ORDER_SNAPSHOT_COOKIE_NAME, getCartLines, readOrderSnapshotFromCookie } from "@/lib/cart";
import { formatIdr } from "@/lib/format";
import { readParam, parseAmount, normalizeAmount, buildNicepayTimestamp, buildMerchantToken, resolveStatus, statusUI } from "@/lib/utils";

const iMid = process.env.NICEPAY_IMID as string;
const merchantKey = process.env.NICEPAY_MERCHANT_KEY as string;

export default async function ResultPage({
  searchParams,
}: Readonly<{
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}>) {
  const params = (await searchParams) ?? {};
  const reference = readParam(params.referenceNo);
  const tXid = readParam(params.tXid);
  const paymentStatus = readParam(params.status);
  const paymentMethod = readParam(params.payMethod) as PayMethodCode;
  const resultCd = readParam(params.resultCd);
  const resultMsg = readParam(params.resultMsg);
  const amountRaw = readParam(params.amt);
  const amount = parseAmount(amountRaw);
  const normalizedAmount = normalizeAmount(amountRaw);
  const currency = readParam(params.currency) ?? "IDR";

  let status: Status = resolveStatus(paymentMethod, paymentStatus);
  let message = resultMsg ?? "No gateway message was returned.";
  let verifiedTxId = tXid ?? "N/A";
  let verifiedReference = reference ?? tXid ?? "N/A";
  let verifiedAmount = amount;

  if (resultCd && resultCd !== "0000" && resultCd !== "1000") {
    status = "failed";
    message = `Payment failed with code ${resultCd}: ${resultMsg}`;
  } else if (tXid && reference && normalizedAmount) {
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
        status = resolveStatus(inquiry.payMethod,inquiry.status);
        message = inquiry.resultMsg ?? "Transaction state verified with NICEPAY.";
        verifiedTxId = inquiry.tXid ?? tXid;
        verifiedReference = inquiry.referenceNo ?? reference;
        verifiedAmount = parseAmount(inquiry.amt) || amount;
      }
    } catch (error) {
      status = "pending";
      message = error instanceof Error ? error.message : "Unable to verify payment status right now.";
    }
  } else {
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
  };

  const ui = statusUI(verified.status);

  const cookieStore = await cookies();
  const orderSnapshot = readOrderSnapshotFromCookie(
    cookieStore.get(ORDER_SNAPSHOT_COOKIE_NAME)?.value,
  );
  // Only show the order items when the signed snapshot belongs to the transaction
  // that was actually returned and verified on this page.
  const orderLines =
    orderSnapshot && orderSnapshot.referenceNo === verified.reference
      ? getCartLines(orderSnapshot)
      : [];
  const orderSubtotal = orderLines.reduce((sum, line) => sum + line.lineTotal, 0);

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
                ? (verified.currency || "IDR") === "IDR"
                  ? formatIdr(verified.amount)
                  : new Intl.NumberFormat("id-ID", { style: "currency", currency: verified.currency }).format(verified.amount)
                : "—"}
            </p>
          </div>
          <div>
            <p className="text-sm text-[var(--muted)]">Status</p>
            <p className="text-lg font-semibold text-[var(--foreground)]">{verified.status}</p>
          </div>
        </div>
      </section>

      {orderLines.length > 0 ? (
        <section className="rounded-[var(--radius-xl)] border border-[var(--line)] bg-[var(--background-elevated)] p-6 shadow-[var(--shadow-soft)]">
          <h2 className="text-sm font-semibold tracking-[0.2em] text-[var(--muted)]">
            ITEMS IN THIS ORDER
          </h2>
          <ul className="mt-2">
            {orderLines.map((line) => (
              <li
                key={line.product.id}
                className="flex items-center gap-4 border-b border-[#e8edf1] py-4 last:border-b-0"
              >
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[var(--line)] bg-[#f5f7fa]">
                  <Image
                    src={line.product.imageSrc}
                    alt={line.product.imageAlt}
                    fill
                    className="object-cover"
                    sizes="56px"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[var(--foreground)]">
                    {line.product.name}
                  </p>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    Qty {line.quantity} × {formatIdr(line.product.price)}
                  </p>
                </div>
                <p className="shrink-0 text-sm font-bold text-[var(--foreground)]">
                  {formatIdr(line.lineTotal)}
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex items-center justify-between gap-4 border-t border-[var(--line)] pt-4">
            <p className="text-base font-bold text-[var(--foreground)]">Subtotal</p>
            <p className="text-base font-bold text-[var(--foreground)]">
              {formatIdr(orderSubtotal)}
            </p>
          </div>
        </section>
      ) : null}

      <Link href="/" className="text-sm font-semibold text-[var(--brand)]">
        Back to catalog
      </Link>
    </main>
  );
}
