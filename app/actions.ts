"use server";

import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  CART_COOKIE_NAME,
  buildSignedCartCookie,
  getProductById,
  readCartFromCookie,
  type CheckoutPayload,
} from "./lib/demo-store";

const ONE_WEEK_SECONDS = 60 * 60 * 24 * 7;

export async function addToCartAction(formData: FormData) {
  const productIdValue = formData.get("productId");
  const productId = typeof productIdValue === "string" ? productIdValue : "";
  const quantity = Number(formData.get("quantity") ?? 1);
  const safeQuantity = Number.isFinite(quantity)
    ? Math.max(1, Math.floor(quantity))
    : 1;

  const product = getProductById(productId);
  if (!product) {
    return { success: false as const };
  }

  const cookieStore = await cookies();
  const existingCart = readCartFromCookie(cookieStore.get(CART_COOKIE_NAME)?.value);

  const nextItems = [...existingCart.items];
  const existing = nextItems.find((item) => item.productId === productId);
  if (existing) {
    existing.quantity += safeQuantity;
  } else {
    nextItems.push({ productId, quantity: safeQuantity });
  }

  cookieStore.set(CART_COOKIE_NAME, buildSignedCartCookie({ items: nextItems }), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ONE_WEEK_SECONDS,
  });

  revalidatePath("/", "page");
  revalidatePath("/cart", "page");

  return {
    success: true as const,
    productName: product.name,
  };
}

export async function updateCartQuantityAction(formData: FormData) {
  const productIdValue = formData.get("productId");
  const productId = typeof productIdValue === "string" ? productIdValue : "";
  const deltaValue = formData.get("delta");
  const delta = typeof deltaValue === "string" ? Number(deltaValue) : 0;

  if (!getProductById(productId) || !Number.isFinite(delta)) {
    redirect("/cart");
  }

  const cookieStore = await cookies();
  const existingCart = readCartFromCookie(cookieStore.get(CART_COOKIE_NAME)?.value);
  const nextItems = [...existingCart.items];
  const existing = nextItems.find((item) => item.productId === productId);

  if (existing) {
    existing.quantity += delta;
    if (existing.quantity <= 0) {
      const filteredItems = nextItems.filter((item) => item.productId !== productId);
      cookieStore.set(CART_COOKIE_NAME, buildSignedCartCookie({ items: filteredItems }), {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: ONE_WEEK_SECONDS,
      });

      redirect("/cart");
    }
  } else if (delta > 0) {
    nextItems.push({ productId, quantity: delta });
  }

  cookieStore.set(CART_COOKIE_NAME, buildSignedCartCookie({ items: nextItems }), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ONE_WEEK_SECONDS,
  });

  redirect("/cart");
}

function buildNicepayTimestamp(date = new Date()) {
  return date.toISOString().replace(/[-:T.]/g, "").slice(0, 14);
}

function buildMerchantToken(timestamp: string, iMid: string, referenceNo: string, amount: number, merchantKey: string) {
  return createHash("sha256")
    .update(`${timestamp}${iMid}${referenceNo}${amount}${merchantKey}`)
    .digest("hex");
}

export async function checkoutAction(formData: FormData) {
  const payloadValue = formData.get("payload");
  const payloadRaw = typeof payloadValue === "string" ? payloadValue : "";
  if (!payloadRaw) {
    redirect("/cart");
  }

  let payload: CheckoutPayload;
  try {
    payload = JSON.parse(payloadRaw) as CheckoutPayload;
  } catch {
    redirect("/cart");
  }

  const iMid = process.env.NICEPAY_IMID ?? "IONPAYTEST";
  const merchantKey = process.env.NICEPAY_MERCHANT_KEY ?? "";
  const registrationUrl = process.env.NICEPAY_REGISTRATION_URL ?? "https://dev.nicepay.co.id/nicepay/redirect/v2/registration";
  const timestamp = buildNicepayTimestamp();
  const referenceNo = `OrdNo-${timestamp}`;
  const merchantToken = buildMerchantToken(timestamp, iMid, referenceNo, payload.amount, merchantKey);

  const registrationPayload = {
    timeStamp: timestamp,
    iMid,
    payMethod: "05",
    currency: "IDR",
    amt: String(payload.amount),
    referenceNo,
    callBackUrl: "https://tototrapsilo.d/blog",
    dbProcessUrl: "http://ptsv2.com/t/dbProcess/post",
    goodsNm: "Testing Transaction Nicepay",
    billingNm: "Ilman Majid Abdul Qodir",
    billingPhone: "089501515444",
    billingEmail: "ilman.majid@nicepay.co.id",
    billingAddr: "Nicepay Company",
    billingCity: "Nicepay City",
    billingState: "toto.trapsilo@nicepay.co.id",
    billingPostCd: "12345",
    billingCountry: "Jakarta",
    deliveryNm: "email@merchant.com",
    deliveryPhone: "12345678",
    deliveryAddr: "Jalan Bukit Berbunga 22",
    deliveryCity: "Jakarta",
    deliveryState: "DKI Jakarta",
    deliveryPostCd: "12345",
    deliveryCountry: "Indonesia",
    description: "Makanan Khas Italia",
    merchantToken,
    userIP: "127.0.0.1",
    cartData: JSON.stringify({
      count: String(payload.items.length),
      item: payload.items.map((item) => ({
        img_url: "https://d3nevzfk7ii3be.cloudfront.net/igi/vOrGHXlovukA566A.medium",
        goods_name: item.name,
        goods_detail: item.name,
        goods_amt: String(item.unitPrice),
        goods_quantity: String(item.qty),
      })),
    }),
    sellers: JSON.stringify([
      {
        sellersId: "SEL123",
        sellersNm: "Sellers 1",
        sellersEmail: "sellers@test.com",
        sellersAddress: {
          sellerNm: "Sellers",
          sellerLastNm: "1",
          sellerAddr: "jalan berbangsa 1",
          sellerCity: "Jakarta Barat",
          sellerPostCd: "12344",
          sellerPhone: "08123456789",
          sellerCountry: "ID",
        },
      },
    ]),
    mitraCd: "",
    msId: "",
    msFee: "",
    msFeeType: "",
    escrowCl: "",
  };

  const response = await fetch(registrationUrl, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify(registrationPayload),
  });

  console.log("NICEPAY registration request", registrationUrl, registrationPayload);

  const responseText = await response.text();
  console.log("NICEPAY registration response", response.status, responseText);
  let registrationResponse: unknown;
  try {
    registrationResponse = responseText ? JSON.parse(responseText) : {};
  } catch {
    registrationResponse = { raw: responseText };
  }

  if (!response.ok) {
    console.error("NICEPAY registration failed", response.status, registrationResponse);
    redirect("/cart");
  }

  const cookieStore = await cookies();
  cookieStore.delete(CART_COOKIE_NAME);

  const redirectUrl =
    typeof registrationResponse === "object" && registrationResponse !== null && "redirectUrl" in registrationResponse
      ? String((registrationResponse as { redirectUrl?: string }).redirectUrl)
      : typeof registrationResponse === "object" && registrationResponse !== null && "url" in registrationResponse
        ? String((registrationResponse as { url?: string }).url)
        : null;

  redirect(redirectUrl ?? "/result?reference=" + referenceNo);
}
