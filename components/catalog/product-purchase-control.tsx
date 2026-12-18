"use client";

import { useActionState, useEffect } from "react";
import { addToCartAction, updateCartQuantityAction } from "@/app/actions";
import { useCartDrawer } from "@/components/cart/cart-drawer-provider";

type AddToCartState = {
  success: boolean;
  productName?: string;
};

const initialState: AddToCartState = {
  success: false,
};

async function submitAddToCart(_prevState: AddToCartState, formData: FormData) {
  return addToCartAction(formData);
}

const STEPPER_BUTTON_CLASS =
  "flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-[var(--line-soft)] bg-white text-[#111827] transition hover:bg-[#f9fafb] focus:outline-none focus:ring-2 focus:ring-[#111827] focus:ring-offset-1 active:bg-[#f3f4f6] disabled:cursor-not-allowed disabled:opacity-60";

type ProductPurchaseControlProps = {
  productId: string;
  productName: string;
  quantity: number;
};

export function ProductPurchaseControl({
  productId,
  productName,
  quantity,
}: Readonly<ProductPurchaseControlProps>) {
  const [state, formAction, pending] = useActionState(submitAddToCart, initialState);
  const { openCart } = useCartDrawer();

  useEffect(() => {
    if (state.success) {
      openCart();
    }
  }, [openCart, state]);

  if (quantity > 0) {
    return (
      <QuantityStepper productId={productId} productName={productName} quantity={quantity} />
    );
  }

  return (
    <form action={formAction}>
      <input type="hidden" name="productId" value={productId} />
      <button
        type="submit"
        disabled={pending}
        className="flex h-10 w-full cursor-pointer items-center justify-center rounded-xl bg-[var(--action)] px-4 text-sm font-bold text-white transition hover:bg-[var(--action-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--action)] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {pending ? "Adding..." : "Add to Cart"}
      </button>
    </form>
  );
}

function QuantityStepper({
  productId,
  productName,
  quantity,
}: Readonly<{
  productId: string;
  productName: string;
  quantity: number;
}>) {
  return (
    <div className="flex h-10 items-center rounded-2xl border border-[var(--line-soft)] bg-white p-[3px]">
      <form action={updateCartQuantityAction}>
        <input type="hidden" name="productId" value={productId} />
        <input type="hidden" name="delta" value={-1} />
        <button
          type="submit"
          aria-label={`Decrease quantity of ${productName}`}
          className={STEPPER_BUTTON_CLASS}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="h-3.5 w-3.5"
          >
            <path d="M3.5 8h9" />
          </svg>
        </button>
      </form>
      <span
        aria-live="polite"
        className="flex-1 text-center text-base font-bold text-[#111827]"
      >
        {quantity}
      </span>
      <form action={updateCartQuantityAction}>
        <input type="hidden" name="productId" value={productId} />
        <input type="hidden" name="delta" value={1} />
        <button
          type="submit"
          aria-label={`Increase quantity of ${productName}`}
          className={STEPPER_BUTTON_CLASS}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="h-3.5 w-3.5"
          >
            <path d="M8 3.5v9M3.5 8h9" />
          </svg>
        </button>
      </form>
    </div>
  );
}
