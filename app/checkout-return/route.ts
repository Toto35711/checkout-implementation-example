import { NextRequest, NextResponse } from "next/server";
import {
  buildSignedOrderSnapshotCookie,
  CART_COOKIE_NAME,
  ORDER_SNAPSHOT_COOKIE_NAME,
  ORDER_SNAPSHOT_MAX_AGE_SECONDS,
  readCartFromCookie,
} from "@/lib/cart";

function redirectToResult(req: NextRequest, params: URLSearchParams) {
  const response = NextResponse.redirect(new URL(`/result?${params.toString()}`, req.url));
  const referenceNo = params.get("referenceNo");
  const cartCookie = req.cookies.get(CART_COOKIE_NAME);

  if (referenceNo && referenceNo.trim().length > 0 && cartCookie) {
    const cart = readCartFromCookie(cartCookie.value);

    if (cart.items.length > 0) {
      // Keep a short-lived, signed snapshot of the order items for the result page,
      // then clear the cart now that the shopper is back from NICEPAY.
      response.cookies.set(
        ORDER_SNAPSHOT_COOKIE_NAME,
        buildSignedOrderSnapshotCookie({ referenceNo, items: cart.items }),
        {
          httpOnly: true,
          sameSite: "lax",
          secure: process.env.NODE_ENV === "production",
          path: "/",
          maxAge: ORDER_SNAPSHOT_MAX_AGE_SECONDS,
        },
      );
    }

    response.cookies.delete({ name: CART_COOKIE_NAME, path: "/" });
  }

  return response;
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url);

  return redirectToResult(req, url.searchParams);
}

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const params = new URLSearchParams();

  formData.forEach((value, key) => {
    params.append(key, String(value));
  });

  return redirectToResult(req, params);
}
