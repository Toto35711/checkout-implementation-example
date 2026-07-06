"use server";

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

  if (!getProductById(productId)) {
    return;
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

  const createTransactionRequest = {
    merchantId: payload.merchantId,
    reference: payload.reference,
    currency: payload.currency,
    amount: payload.amount,
    items: payload.items,
    customer: payload.customer,
    returnUrl: payload.returnUrl,
    webhookUrl: payload.webhookUrl,
  };

  // Integration stub: replace this mock NICEPAY create-transaction call with the real endpoint.
  // const createResponse = await fetch("https://api.nicepay.example/transactions", {
  //   method: "POST",
  //   headers: { "content-type": "application/json" },
  //   body: JSON.stringify(createTransactionRequest),
  // });
  // const createTransactionResponse = await createResponse.json();
  const createTransactionResponse = {
    reference: payload.reference,
    checkoutUrl: `https://sandbox.nicepay.example/checkout/${payload.reference}`,
    requestEcho: createTransactionRequest,
  };

  const cookieStore = await cookies();
  cookieStore.delete(CART_COOKIE_NAME);

  redirect(createTransactionResponse.checkoutUrl);
}
