"use client";

import { useEffect } from "react";
import Image from "next/image";
import type { CartLine } from "@/lib/types";
import { formatIdr } from "@/lib/format";
import { updateCartQuantityAction } from "@/app/actions";
import { CheckoutForm } from "@/components/ui/checkout-form";
import { useCartDrawer } from "./cart-drawer-provider";

export function CartDrawer({
  lines,
  total,
  itemCount,
}: Readonly<{
  lines: CartLine[];
  total: number;
  itemCount: number;
}>) {
  const { isOpen, closeCart } = useCartDrawer();

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeCart();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, closeCart]);

  return (
    <>
      <div
        aria-hidden="true"
        onClick={closeCart}
        className={`fixed inset-0 z-[60] bg-black/45 backdrop-blur-[1px] transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Your cart"
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={`fixed inset-x-0 bottom-0 z-[70] flex max-h-[85vh] flex-col overflow-hidden rounded-t-2xl bg-white shadow-[0_-18px_50px_-20px_rgba(17,24,39,0.45)] transition-transform duration-300 ease-out md:inset-x-auto md:inset-y-0 md:right-0 md:max-h-none md:w-full md:max-w-md md:rounded-none md:shadow-[-18px_0_50px_-24px_rgba(17,24,39,0.45)] ${
          isOpen
            ? "translate-y-0 md:translate-x-0"
            : "translate-y-full md:translate-y-0 md:translate-x-full"
        }`}
      >
        <div className="mx-auto mt-2 h-1.5 w-12 shrink-0 rounded-full bg-[var(--line)] md:hidden" />

        <div className="flex items-start justify-between gap-4 px-6 pb-3 pt-4 md:pt-7">
          <div className="flex w-full items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[var(--foreground)]">Your Cart</h2>
            <div className="flex items-center gap-3">
              <p className="text-base font-semibold text-[var(--foreground)]">
                ({itemCount} {itemCount === 1 ? "item" : "items"})
              </p>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Close cart"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--line)] text-[var(--muted)] transition hover:border-[var(--brand)] hover:text-[var(--brand)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)] focus:ring-offset-2"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-4 w-4"
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6">
          {lines.length === 0 ? (
            <div className="flex h-full min-h-40 flex-col items-center justify-center gap-2 py-10 text-center">
              <p className="text-base font-semibold text-[var(--foreground)]">Your cart is empty.</p>
              <p className="text-sm text-[var(--muted)]">Add some Nicy picks to get started.</p>
            </div>
          ) : (
            <ul>
              {lines.map((line) => (
                <li
                  key={line.product.id}
                  className="flex items-center gap-4 border-b border-[#e8edf1] py-4 last:border-b-0"
                >
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-[var(--line)] bg-[#f5f7fa]">
                    <Image
                      src={line.product.imageSrc}
                      alt={line.product.imageAlt}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-base font-semibold text-[var(--foreground)]">
                      {line.product.name}
                    </p>
                    <div className="mt-1.5 flex items-center gap-1.5 text-sm text-[var(--muted)]">
                      <span>Qty:</span>
                      <form action={updateCartQuantityAction}>
                        <input type="hidden" name="productId" value={line.product.id} />
                        <input type="hidden" name="delta" value="-1" />
                        <button
                          type="submit"
                          aria-label={`Decrease quantity of ${line.product.name}`}
                          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-[var(--line)] leading-none transition hover:border-[var(--brand)] hover:text-[var(--brand)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)]"
                        >
                          −
                        </button>
                      </form>
                      <span className="min-w-5 text-center font-semibold text-[var(--foreground)]">
                        {line.quantity}
                      </span>
                      <form action={updateCartQuantityAction}>
                        <input type="hidden" name="productId" value={line.product.id} />
                        <input type="hidden" name="delta" value="1" />
                        <button
                          type="submit"
                          aria-label={`Increase quantity of ${line.product.name}`}
                          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-[var(--line)] leading-none transition hover:border-[var(--brand)] hover:text-[var(--brand)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)]"
                        >
                          +
                        </button>
                      </form>
                    </div>
                  </div>

                  <p className="shrink-0 text-base font-bold text-[var(--foreground)]">
                    {formatIdr(line.lineTotal)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="shrink-0 px-6 pb-6 pt-4">
          <div className="flex items-center justify-between gap-4 border-t border-[var(--line)] pt-5">
            <p className="text-lg font-bold text-[var(--foreground)]">Subtotal</p>
            <p className="text-lg font-bold text-[var(--foreground)]">{formatIdr(total)}</p>
          </div>

          <div className="mt-4">
            <CheckoutForm
              label="Checkout"
              errorClassName="text-left"
              formClassName="flex w-full flex-col gap-3"
              buttonClassName="w-full cursor-pointer rounded-xl bg-[#0b1220] px-5 py-3.5 text-sm font-semibold text-white transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-[var(--brand)] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
            />
          </div>

          <p className="mt-4 text-center text-xs text-[var(--muted)]">Powered by NICEPAY</p>
        </div>
      </aside>
    </>
  );
}
