import Image from "next/image";
import { formatIdr } from "@/lib/format";
import type { Product } from "@/lib/types";
import { ProductPurchaseControl } from "./product-purchase-control";

type ProductCardProps = {
  product: Product;
  quantity: number;
};

export function ProductCard({ product, quantity }: Readonly<ProductCardProps>) {
  return (
    <article className="flex flex-col rounded-lg border border-[var(--line)] bg-[var(--background-elevated)] p-4">
      <div className="relative aspect-[8/7] overflow-hidden rounded-lg bg-[#f5f7fa]">
        <Image
          src={product.imageSrc}
          alt={product.imageAlt}
          fill
          className="object-cover"
          sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
        />
      </div>

      <div className="mt-3.5 flex items-baseline justify-between gap-2">
        <h2 className="text-[15px] font-bold leading-5 text-[var(--foreground)]">{product.name}</h2>
        <p className="shrink-0 text-[15px] font-bold leading-5 text-[var(--foreground)]">
          {formatIdr(product.price)}
        </p>
      </div>
      <p className="mt-1 text-xs leading-5 text-[var(--muted)]">{product.description}</p>

      <div className="mt-3.5">
        <ProductPurchaseControl
          productId={product.id}
          productName={product.name}
          quantity={quantity}
        />
      </div>
    </article>
  );
}
