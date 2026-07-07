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
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line)] text-xl text-[var(--foreground)]"
              aria-label="Open navigation"
            >
              <span aria-hidden="true">≡</span>
            </button>
            <Link href="/" className="flex items-center gap-3">
              <span className="text-2xl font-medium tracking-tight">furr</span>
              <span className="h-6 w-px bg-[var(--line)]" />
              <span className="text-3xl font-semibold tracking-tight">chase</span>
            </Link>
          </div>

          <nav className="hidden items-center gap-7 text-sm font-semibold text-[var(--muted)] md:flex">
            <Link href="/" className="hover:text-[var(--foreground)]">Shop</Link>
            <Link href="/result?reference=FURRCHASE-demo-pending" className="hover:text-[var(--foreground)]">
              Track payment
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden items-center rounded-full border border-[var(--line)] bg-[var(--background-elevated)] px-4 py-2 text-sm text-[var(--muted)] lg:flex lg:min-w-72">
              <span>Search products</span>
            </div>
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
            <p className="text-lg font-semibold tracking-tight">Furrchase</p>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              Demo storefront for explaining how a merchant hands a cart to NICEPAY hosted checkout.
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
              <li>Hosted checkout flow</li>
              <li>Webhook verification</li>
              <li>Server Actions</li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
