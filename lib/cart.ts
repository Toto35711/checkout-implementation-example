import "server-only";

import { createHmac } from "node:crypto";
import { PRODUCTS } from "./data/products";
import { Cart, CartItem, CartLine } from "./types";

export const CART_COOKIE_NAME = "nicepay_shop_cart";
export const ORDER_SNAPSHOT_COOKIE_NAME = "nicepay_shop_order_snapshot";
export const ORDER_SNAPSHOT_MAX_AGE_SECONDS = 60 * 30;
const SIGNING_SECRET = process.env.CART_SIGNING_SECRET ?? "nicepay-shop-secret";

export type OrderSnapshot = {
  referenceNo: string;
  items: CartItem[];
};

export function getProductById(productId: string) {
  return PRODUCTS.find((product) => product.id === productId);
}

function cartFallback(): Cart {
  return { items: [] };
}

function sign(value: string) {
  return createHmac("sha256", SIGNING_SECRET).update(value).digest("base64url");
}

function toBase64Url(input: string) {
  return Buffer.from(input, "utf8").toString("base64url");
}

function fromBase64Url(input: string) {
  return Buffer.from(input, "base64url").toString("utf8");
}

function encodeSignedPayload(value: unknown) {
  const payload = toBase64Url(JSON.stringify(value));
  const signature = sign(payload);
  return `${payload}.${signature}`;
}

function decodeSignedPayload(cookieValue?: string): unknown | null {
  if (!cookieValue) {
    return null;
  }

  const [payload, signature] = cookieValue.split(".");
  if (!payload || !signature || sign(payload) !== signature) {
    return null;
  }

  try {
    return JSON.parse(fromBase64Url(payload));
  } catch {
    return null;
  }
}

function normalizeItems(rawItems: unknown): CartItem[] {
  if (!Array.isArray(rawItems)) {
    return [];
  }

  return rawItems
    .filter((item): item is CartItem => {
      if (!item || typeof item !== "object") {
        return false;
      }

      const candidate = item as Partial<CartItem>;
      return (
        typeof candidate.productId === "string" &&
        typeof candidate.quantity === "number" &&
        Number.isFinite(candidate.quantity) &&
        Boolean(getProductById(candidate.productId))
      );
    })
    .map((item) => ({
      productId: item.productId,
      quantity: Math.max(1, Math.floor(item.quantity)),
    }));
}

export function buildSignedCartCookie(cart: Cart) {
  // Deliberate demo simplification: we keep cart state in a signed cookie so readers can understand
  // the complete flow without adding a database or client-side state management.
  return encodeSignedPayload({ items: normalizeItems(cart.items) });
}

export function readCartFromCookie(cookieValue?: string): Cart {
  const parsed = decodeSignedPayload(cookieValue);
  if (!parsed || typeof parsed !== "object" || !Array.isArray((parsed as Cart).items)) {
    return cartFallback();
  }

  return {
    items: normalizeItems((parsed as Cart).items),
  };
}

export function buildSignedOrderSnapshotCookie(snapshot: OrderSnapshot) {
  return encodeSignedPayload({
    referenceNo: typeof snapshot.referenceNo === "string" ? snapshot.referenceNo : "",
    items: normalizeItems(snapshot.items),
  });
}

export function readOrderSnapshotFromCookie(cookieValue?: string): OrderSnapshot | null {
  const parsed = decodeSignedPayload(cookieValue);
  if (!parsed || typeof parsed !== "object") {
    return null;
  }

  const candidate = parsed as Partial<OrderSnapshot>;
  if (
    typeof candidate.referenceNo !== "string" ||
    candidate.referenceNo.trim().length === 0 ||
    !Array.isArray(candidate.items)
  ) {
    return null;
  }

  return {
    referenceNo: candidate.referenceNo,
    items: normalizeItems(candidate.items),
  };
}

export function getCartLines(cart: Cart): CartLine[] {
  return cart.items
    .map((item) => {
      const product = getProductById(item.productId);
      if (!product) {
        return null;
      }

      return {
        product,
        quantity: item.quantity,
        lineTotal: product.price * item.quantity,
      };
    })
    .filter((line): line is NonNullable<typeof line> => Boolean(line));
}
