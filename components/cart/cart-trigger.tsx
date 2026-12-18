"use client";

import { useCartDrawer } from "./cart-drawer-provider";

export function CartTrigger({
  className,
  children,
  ariaLabel,
}: Readonly<{
  className?: string;
  children: React.ReactNode;
  ariaLabel?: string;
}>) {
  const { openCart } = useCartDrawer();

  return (
    <button type="button" onClick={openCart} className={className} aria-label={ariaLabel}>
      {children}
    </button>
  );
}
