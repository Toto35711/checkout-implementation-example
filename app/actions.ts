"use server";

import { buildSignedCartCookie, CART_COOKIE_NAME, getCartLines, getProductById, ORDER_SNAPSHOT_COOKIE_NAME, readCartFromCookie } from "@/lib/cart";
import { registerNicepayTransaction } from "@/lib/gateway";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const ONE_WEEK_SECONDS = 60 * 60 * 24 * 7;

export type CheckoutActionState = {
  error: string | null;
};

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

  revalidatePath("/", "layout");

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
    return;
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
      revalidatePath("/", "layout");
      return;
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
  revalidatePath("/", "layout");
}

export async function checkoutAction(state: CheckoutActionState): Promise<CheckoutActionState> {
  const previousError = state.error;

  const cookieStore = await cookies();
  const cart = readCartFromCookie(cookieStore.get(CART_COOKIE_NAME)?.value);
  const lines = getCartLines(cart);

  if (lines.length === 0) {
    return { error: "Your cart is empty." };
  }

  let checkoutResult;
  try {
    checkoutResult = await registerNicepayTransaction(lines);
  } catch (error) {
    console.error("NICEPAY checkout failed", error);
    return { error: error instanceof Error ? error.message : previousError ?? "Checkout failed" };
  }

  // Keep the cart cookie until the shopper returns from NICEPAY so an abandoned
  // payment does not empty the cart. Clear any stale snapshot from a previous order.
  cookieStore.delete(ORDER_SNAPSHOT_COOKIE_NAME);

  redirect(checkoutResult.redirectUrl);
}
