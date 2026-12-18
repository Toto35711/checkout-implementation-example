"use client";

import { useActionState, useEffect } from "react";
import { addToCartAction } from "../../app/actions";
import { useCartDrawer } from "../cart/cart-drawer-provider";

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

export function AddToCartForm({
  productId,
  label,
  buttonClassName,
  formClassName,
}: Readonly<{
  productId: string;
  label: string;
  buttonClassName: string;
  formClassName?: string;
}>) {
  const [state, formAction, pending] = useActionState(submitAddToCart, initialState);
  const { openCart } = useCartDrawer();

  useEffect(() => {
    if (state.success) {
      openCart();
    }
  }, [openCart, state.success]);

  return (
    <form action={formAction} className={formClassName}>
      <input type="hidden" name="productId" value={productId} />
      <button type="submit" disabled={pending} className={buttonClassName}>
        {pending ? "Adding..." : label}
      </button>
    </form>
  );
}
