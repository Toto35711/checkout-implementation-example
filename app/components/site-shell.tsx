import type { ReactNode } from "react";
import { cookies } from "next/headers";
import Link from "next/link";
import { CART_COOKIE_NAME, readCartFromCookie } from "../lib/demo-store";

export async function SiteShell({ children }: Readonly<{ children: ReactNode }>) {
  const cookieStore = await cookies();
  const cart = readCartFromCookie(cookieStore.get(CART_COOKIE_NAME)?.value);
  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen text-[var(--foreground)]">
      <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-4 sm:py-5">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-3">
              <span className="text-2xl font-medium tracking-tight">NICEPAY</span>
              <span className="h-6 w-px bg-[var(--line)]" />
              <span className="text-3xl font-semibold tracking-tight">Shop</span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/cart"
              className="inline-flex items-center gap-2 rounded-lg border border-[#90afbd] bg-[#f8fcff] px-4 py-2 text-sm font-semibold text-[var(--brand)]"
            >
              <span aria-hidden="true">🛒</span>
              <span>Checkout</span>
              <span className="rounded-full bg-[#e11d48] px-2 py-0.5 text-xs text-white">{itemCount}</span>
            </Link>
          </div>
        </div>
      </header>

      <main>{children}</main>

      <footer className="mt-8 border-t border-[var(--line)] bg-white/80">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-6 py-10 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-lg font-semibold tracking-tight">NICEPAY Shop</p>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              This is a demo storefront that shows how to integrate NICEPAY hosted checkout into your application. This is for testing purposes only.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">Shop</p>
            <ul className="mt-3 space-y-2 text-sm text-[var(--muted)]">
              <li><Link href="/">Catalog</Link></li>
              <li><Link href="/cart">Cart</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">Learn</p>
            <ul className="mt-3 space-y-2 text-sm text-[var(--muted)]">
              <li><Link href="https://docs.nicepay.co.id/en" target="_blank">Docs</Link></li>
              <li><Link href="https://docs.nicepay.co.id/en/nicepay-api-checkout" target="_blank">Checkout API</Link></li>
              <li><Link href="https://docs.nicepay.co.id/en/payment-page-customization" target="_blank">Checkout Customization</Link></li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
