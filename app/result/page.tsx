import Link from "next/link";

type Status = "success" | "failed" | "pending";

type GatewayStatusResponse = {
  reference: string;
  status: Status;
  amount: number;
  currency: string;
  message: string;
  tXid?: string;
  transactionDate?: string;
  transactionTime?: string;
  description?: string;
  billingName?: string;
  goodsName?: string;
  bankCode?: string;
  accountNo?: string;
};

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

function resolveStatus(resultCd?: string) {
  if (resultCd === "0000") {
    return "success";
  }

  if (resultCd) {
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
  const reference = readParam(params.referenceNo ?? params.reference);
  const tXid = readParam(params.tXid);
  const resultCd = readParam(params.resultCd);
  const resultMsg = readParam(params.resultMsg);
  const amount = parseAmount(readParam(params.amt));
  const currency = readParam(params.currency) ?? "IDR";
  const description = readParam(params.description);
  const billingName = readParam(params.billingNm);
  const goodsName = readParam(params.goodsNm);
  const bankCode = readParam(params.bankCd);
  const accountNo = readParam(params.vacctNo);
  const transactionDate = readParam(params.transDt);
  const transactionTime = readParam(params.transTm);

  const verified: GatewayStatusResponse = {
    reference: reference ?? tXid ?? "N/A",
    status: resolveStatus(resultCd),
    amount,
    currency,
    message: resultMsg ?? "No gateway message was returned.",
    tXid: tXid ?? undefined,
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
        <p className="text-sm font-semibold tracking-[0.2em] text-[var(--muted)]">FURRCHASE RESULT</p>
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
          <div>
            <p className="text-sm text-[var(--muted)]">Gateway message</p>
            <p className="text-[var(--foreground)]">{verified.message}</p>
          </div>
          <div>
            <p className="text-sm text-[var(--muted)]">Transaction time</p>
            <p className="text-[var(--foreground)]">
              {verified.transactionDate && verified.transactionTime
                ? `${verified.transactionDate} ${verified.transactionTime}`
                : "—"}
            </p>
          </div>
          <div>
            <p className="text-sm text-[var(--muted)]">Description</p>
            <p className="text-[var(--foreground)]">{verified.description ?? "—"}</p>
          </div>
          <div>
            <p className="text-sm text-[var(--muted)]">Customer</p>
            <p className="text-[var(--foreground)]">{verified.billingName ?? "—"}</p>
          </div>
          <div>
            <p className="text-sm text-[var(--muted)]">Items</p>
            <p className="text-[var(--foreground)]">{verified.goodsName ?? "—"}</p>
          </div>
          <div>
            <p className="text-sm text-[var(--muted)]">Bank / account</p>
            <p className="text-[var(--foreground)]">{verified.bankCode && verified.accountNo ? `${verified.bankCode} • ${verified.accountNo}` : "—"}</p>
          </div>
        </div>
      </section>

      <Link href="/" className="text-sm font-semibold text-[var(--brand)]">
        Back to catalog
      </Link>
    </main>
  );
}
