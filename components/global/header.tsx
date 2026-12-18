import { readCartFromCookie, CART_COOKIE_NAME } from "@/lib/cart";
import { cookies } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { CartTrigger } from "@/components/cart/cart-trigger";

export async function Header() {
  const cookieStore = await cookies();
  const cart = readCartFromCookie(cookieStore.get(CART_COOKIE_NAME)?.value);
  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-4 py-4 sm:gap-4 sm:px-6 sm:py-5">
        <div className="flex min-w-0 items-center gap-4">
          <Link href="/" className="flex items-center gap-2 sm:gap-3">
            <Image
              src="/nice.svg"
              alt="NICE SHOP logo"
              width={56}
              height={39}
              priority
              className="h-auto w-11 shrink-0 sm:w-14"
            />
            <span className="text-xl font-bold tracking-tight sm:text-2xl">NICE SHOP®</span>
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <CartTrigger
            ariaLabel="Open cart"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#90afbd] bg-[#f8fcff] px-3 py-2 text-sm font-semibold text-[var(--brand)] sm:gap-2 sm:px-4"
          >
            <span aria-hidden="true">🛒</span>
            <span>Checkout</span>
            <span className="rounded-full bg-[#e11d48] px-2 py-0.5 text-xs text-white">{itemCount}</span>
          </CartTrigger>
        </div>
      </div>
    </header>
  );
}
