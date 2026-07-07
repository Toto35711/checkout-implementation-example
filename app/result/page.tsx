import Link from "next/link";

type Status = "success" | "failed" | "pending";

type GatewayStatusResponse = {
  reference: string;
  status: Status;
  amount: number;
  currency: "IDR";
  message: string;
};

async function getVerifiedTransactionStatus(reference: string): Promise<GatewayStatusResponse> {
  // TODO: replace with real NICEPAY status-check endpoint.
  // const response = await fetch(`https://api.nicepay.example/transactions/${reference}`, {
  //   method: "GET",
  //   cache: "no-store",
  // });
  // return (await response.json()) as GatewayStatusResponse;
  const fakeStatusMap: Record<string, Status> = {
    success: "success",
    failed: "failed",
    pending: "pending",
  };
  const key = reference.split("-").pop()?.toLowerCase() ?? "pending";

  return {
    reference,
    status: fakeStatusMap[key] ?? "pending",
    amount: 428000,
    currency: "IDR",
    message: "Mock gateway response for demo teaching flow.",
  };
}

function statusUI(status: Status) {
  if (status === "success") {
    return {
      title: "Payment successful",
      tone: "text-[var(--success)]",
      detail: "NICEPAY marked this transaction as paid.",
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
  const referenceRaw = params.reference;
  const reference = Array.isArray(referenceRaw) ? referenceRaw[0] : referenceRaw;

  if (!reference) {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-6 py-14">
        <h1 className="text-3xl font-bold text-[var(--foreground)]">Missing transaction reference</h1>
        <p className="text-[var(--muted)]">Open this page with a reference query parameter.</p>
        <Link href="/" className="text-sm font-semibold text-[var(--brand)]">
          Back to catalog
        </Link>
      </main>
    );
  }

  // We do not trust a status query param from the browser because query strings can be tampered with;
  // status must be verified server-side against the gateway using the transaction reference.
  const verified = await getVerifiedTransactionStatus(reference);
  const ui = statusUI(verified.status);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-14">
      <section className="rounded-[var(--radius-xl)] border border-[var(--line)] bg-[var(--background-elevated)] p-6 shadow-[var(--shadow-soft)]">
        <p className="text-sm font-semibold tracking-[0.2em] text-[var(--muted)]">FURRCHASE RESULT</p>
        <h1 className={`mt-2 text-3xl font-bold ${ui.tone}`}>{ui.title}</h1>
        <p className="mt-2 text-[var(--muted)]">{ui.detail}</p>
      </section>

      <section className="rounded-[var(--radius-xl)] border border-[var(--line)] bg-[#f7f9fc] p-6">
        <p className="text-sm text-[var(--muted)]">Reference</p>
        <p className="text-lg font-semibold text-[var(--foreground)]">{verified.reference}</p>
        <p className="mt-3 text-sm text-[var(--muted)]">Status</p>
        <p className="text-lg font-semibold text-[var(--foreground)]">{verified.status}</p>
        <p className="mt-3 text-sm text-[var(--muted)]">Gateway message</p>
        <p className="text-[var(--foreground)]">{verified.message}</p>
      </section>

      <Link href="/" className="text-sm font-semibold text-[var(--brand)]">
        Back to catalog
      </Link>
    </main>
  );
}
