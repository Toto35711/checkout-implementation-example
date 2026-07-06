import { cookies } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { checkoutAction, updateCartQuantityAction } from "../actions";
import {
  CART_COOKIE_NAME,
  buildCheckoutPayload,
  formatIdr,
  getCartLines,
  readCartFromCookie,
} from "../lib/demo-store";

export default async function CartPage() {
  const cookieStore = await cookies();
  const cart = readCartFromCookie(cookieStore.get(CART_COOKIE_NAME)?.value);
  const lines = getCartLines(cart);
  const total = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const payload = buildCheckoutPayload(lines);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-6 py-10 lg:py-12">
      <header className="rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-sm lg:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-zinc-500">Checkout cart</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-zinc-950 sm:text-4xl">Your cart</h1>
        <p className="mt-3 max-w-2xl text-zinc-600">
          Furrchase keeps the cart server-side and shows the exact NICEPAY payload before checkout.
        </p>
      </header>

      {lines.length === 0 ? (
        <section className="rounded-[1.75rem] border border-zinc-200 bg-zinc-50 p-6">
          <p className="text-zinc-700">Your cart is empty.</p>
          <Link href="/" className="mt-3 inline-block text-sm font-semibold text-[#0f5132]">
            Back to catalog
          </Link>
        </section>
      ) : (
        <>
          <section className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-sm">
            <ul className="space-y-4">
              {lines.map((line) => (
                <li key={line.product.id} className="grid items-center gap-4 border-b border-zinc-100 pb-4 last:border-b-0 last:pb-0 sm:grid-cols-[80px_minmax(0,1fr)_180px_88px]">
                  <div className="relative h-20 w-20 overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50">
                    <Image
                      src={line.product.imageSrc}
                      alt={line.product.imageAlt}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-lg font-semibold text-zinc-950">{line.product.name}</p>
                    <p className="text-sm text-zinc-600">{formatIdr(line.product.price)} each</p>
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <form action={updateCartQuantityAction}>
                      <input type="hidden" name="productId" value={line.product.id} />
                      <input type="hidden" name="delta" value="-1" />
                      <button
                        type="submit"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-300 text-lg font-semibold text-zinc-700 transition hover:border-[#0f5132] hover:text-[#0f5132] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0f5132] focus:ring-offset-2 focus:ring-offset-white"
                        aria-label={`Decrease quantity of ${line.product.name}`}
                      >
                        −
                      </button>
                    </form>
                    <span className="min-w-10 text-center text-sm font-semibold text-zinc-950">
                      {line.quantity}
                    </span>
                    <form action={updateCartQuantityAction}>
                      <input type="hidden" name="productId" value={line.product.id} />
                      <input type="hidden" name="delta" value="1" />
                      <button
                        type="submit"
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0f5132] text-lg font-semibold text-white transition hover:brightness-95 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0f5132] focus:ring-offset-2 focus:ring-offset-white"
                        aria-label={`Increase quantity of ${line.product.name}`}
                      >
                        +
                      </button>
                    </form>
                  </div>
                  <p className="text-left text-lg font-semibold text-zinc-950 sm:text-right">
                    {formatIdr(line.lineTotal)}
                  </p>
                </li>
              ))}
            </ul>
            <div className="mt-5 border-t border-zinc-200 pt-4">
              <div className="flex items-center justify-between">
                <p className="text-xl font-bold text-zinc-900">Order total</p>
                <p className="text-xl font-bold text-[#0f5132]">{formatIdr(total)}</p>
              </div>
              <form action={checkoutAction} className="mt-5 flex justify-end">
                <input type="hidden" name="payload" value={JSON.stringify(payload)} />
                <button
                  type="submit"
                  className="rounded-full bg-[#0f5132] px-5 py-3 text-sm font-semibold text-white cursor-pointer hover:bg-[#0c3e27] focus:outline-none focus:ring-2 focus:ring-[#0f5132] focus:ring-offset-2 focus:ring-offset-white"
                >
                  Checkout with NICEPAY
                </button>
              </form>
            </div>
          </section>

          <section className="rounded-[1.75rem] border border-zinc-200 bg-zinc-950 p-6 text-zinc-100 shadow-sm">
            <details className="group">
              <summary className="cursor-pointer list-none text-sm font-semibold tracking-[0.16em] text-[#a7d8d0]">
                <span className="inline-flex items-center gap-2">
                  TRANSACTION PAYLOAD PREVIEW
                  <span className="text-xs text-zinc-400 transition group-open:rotate-180">⌄</span>
                </span>
              </summary>
              <pre className="mt-4 overflow-x-auto rounded-2xl bg-zinc-900 p-4 text-xs leading-6">
{JSON.stringify(payload, null, 2)}
              </pre>
            </details>
          </section>
        </>
      )}
    </main>
  );
}
