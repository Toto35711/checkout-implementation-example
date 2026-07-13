import { NextRequest, NextResponse } from "next/server";

type Status = "success" | "failed" | "pending";

function readParam(value: string | null | undefined) {
  return value ?? undefined;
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

function escapeHtml(value: string | undefined) {
  if (!value) {
    return "—";
  }

  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;");
}

function buildHtml(requestUrl: string) {
  const url = new URL(requestUrl);
  const params = url.searchParams;

  const reference = readParam(params.get("referenceNo") ?? params.get("reference"));
  const tXid = readParam(params.get("tXid"));
  const resultCd = readParam(params.get("resultCd"));
  const resultMsg = readParam(params.get("resultMsg"));
  const amount = parseAmount(readParam(params.get("amt")));
  const currency = readParam(params.get("currency")) ?? "IDR";
  const description = readParam(params.get("description"));
  const billingName = readParam(params.get("billingNm"));
  const goodsName = readParam(params.get("goodsNm"));
  const bankCode = readParam(params.get("bankCd"));
  const accountNo = readParam(params.get("vacctNo"));
  const transactionDate = readParam(params.get("transDt"));
  const transactionTime = readParam(params.get("transTm"));

  const status: Status = resolveStatus(resultCd);
  const title =
    status === "success" ? "Payment successful" : status === "failed" ? "Payment failed" : "Payment pending";
  const tone = status === "success" ? "#0f766e" : status === "failed" ? "#be123c" : "#0f5b78";
  const detail =
    status === "success"
      ? "NICEPAY confirmed that the transaction completed."
      : status === "failed"
        ? "The payment attempt was not completed."
        : "The gateway has not resolved this transaction yet.";

  const amountText =
    amount > 0
      ? new Intl.NumberFormat("id-ID", { style: "currency", currency }).format(amount)
      : "—";

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Furrchase Result</title>
    <style>
      :root { color-scheme: light; font-family: Inter, "Segoe UI", Arial, sans-serif; }
      body { margin: 0; background: #f3f4f6; color: #111827; }
      main { max-width: 860px; margin: 0 auto; padding: 48px 24px 72px; }
      .card { background: white; border: 1px solid #d7dce2; border-radius: 24px; padding: 24px; box-shadow: 0 14px 40px -26px rgba(17, 24, 39, 0.38); }
      .eyebrow { font-size: 0.8rem; font-weight: 700; letter-spacing: 0.2em; color: #6b7280; text-transform: uppercase; }
      h1 { margin: 10px 0 8px; font-size: 2rem; }
      p { margin: 0; color: #374151; line-height: 1.6; }
      .grid { display: grid; gap: 16px; margin-top: 24px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
      .field { padding: 14px 16px; border-radius: 16px; background: #f7f9fc; border: 1px solid #e5e7eb; }
      .label { font-size: 0.8rem; color: #6b7280; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 6px; }
      .value { font-weight: 600; color: #111827; word-break: break-word; }
      a { color: #0f5b78; font-weight: 700; text-decoration: none; }
      a:hover { text-decoration: underline; }
    </style>
  </head>
  <body>
    <main>
      <section class="card">
        <p class="eyebrow">FURRCHASE RESULT</p>
        <h1 style="color:${tone}">${escapeHtml(title)}</h1>
        <p>${escapeHtml(detail)}</p>
        <div class="grid">
          <div class="field"><div class="label">Reference</div><div class="value">${escapeHtml(reference)}</div></div>
          <div class="field"><div class="label">Transaction ID</div><div class="value">${escapeHtml(tXid)}</div></div>
          <div class="field"><div class="label">Amount</div><div class="value">${escapeHtml(amountText)}</div></div>
          <div class="field"><div class="label">Status</div><div class="value">${escapeHtml(status)}</div></div>
          <div class="field"><div class="label">Gateway message</div><div class="value">${escapeHtml(resultMsg)}</div></div>
          <div class="field"><div class="label">Transaction time</div><div class="value">${escapeHtml(transactionDate && transactionTime ? `${transactionDate} ${transactionTime}` : undefined)}</div></div>
          <div class="field"><div class="label">Description</div><div class="value">${escapeHtml(description)}</div></div>
          <div class="field"><div class="label">Customer</div><div class="value">${escapeHtml(billingName)}</div></div>
          <div class="field"><div class="label">Items</div><div class="value">${escapeHtml(goodsName)}</div></div>
          <div class="field"><div class="label">Bank / account</div><div class="value">${bankCode && accountNo ? `${escapeHtml(bankCode)} • ${escapeHtml(accountNo)}` : "—"}</div></div>
        </div>
        <p style="margin-top: 24px;"><a href="/">Back to catalog</a></p>
      </section>
    </main>
  </body>
</html>`;
}

export async function GET(request: NextRequest) {
  return new NextResponse(buildHtml(request.url), {
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const params = new URLSearchParams();

    formData.forEach((value, key) => {
      if (value instanceof File) {
        return;
      }

      params.append(key, value.toString());
    });

    const redirectUrl = new URL(`/result${params.toString() ? `?${params.toString()}` : ""}`, request.url);
    return NextResponse.redirect(redirectUrl);
  } catch (error) {
    console.error("Result callback form handling failed", error);
    return NextResponse.redirect(new URL("/result", request.url));
  }
}
