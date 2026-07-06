import type { ReactNode } from "react";
import { cookies } from "next/headers";
import Link from "next/link";
import { CART_COOKIE_NAME, readCartFromCookie } from "../lib/demo-store";

export async function SiteShell({ children }: Readonly<{ children: ReactNode }>) {
  const cookieStore = await cookies();
  const cart = readCartFromCookie(cookieStore.get(CART_COOKIE_NAME)?.value);
  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#f7f7f4] text-zinc-900">
      <div className="border-b border-zinc-200 bg-[#0f5132] text-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-2 text-xs sm:text-sm">
          <p className="font-medium">NICEPAY demo merchant Furrchase</p>
          <p className="hidden sm:block">Hosted checkout teaching example with Nicy the cat</p>
        </div>
      </div>

      <header className="sticky top-0 z-50 border-b border-zinc-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0f5132] text-white shadow-sm">
              <span className="text-lg font-black">F</span>
            </div>
            <div>
              <p className="text-lg font-black tracking-tight">Furrchase</p>
              <p className="text-xs text-zinc-500">Nicy merch store</p>
            </div>
          </div>

          <nav className="hidden items-center gap-6 text-sm font-medium text-zinc-600 md:flex">
            <Link href="/">Shop</Link>
            <Link href="/cart">Cart</Link>
            <Link href="/result?reference=FURRCHASE-demo-pending">Result demo</Link>
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden items-center rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2 text-sm text-zinc-400 lg:flex lg:min-w-72">
              <span>Search products</span>
            </div>
            <Link
              href="/cart"
              className="inline-flex items-center gap-2 rounded-full border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-800"
            >
              <span aria-hidden="true">🛒</span>
              <span>Cart</span>
              <span className="rounded-full bg-[#0f5132] px-2 py-0.5 text-xs text-white">{itemCount}</span>
            </Link>
          </div>
        </div>
      </header>

      <main>{children}</main>

      <footer className="border-t border-zinc-200 bg-white">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-6 py-10 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-lg font-black">Furrchase</p>
            <p className="mt-3 text-sm leading-6 text-zinc-600">
              Demo storefront for explaining how a merchant hands a cart to NICEPAY hosted checkout.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-500">Shop</p>
            <ul className="mt-3 space-y-2 text-sm text-zinc-600">
              <li><Link href="/">Catalog</Link></li>
              <li><Link href="/cart">Cart</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-500">Learn</p>
            <ul className="mt-3 space-y-2 text-sm text-zinc-600">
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
