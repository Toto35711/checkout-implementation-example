import { cookies } from "next/headers";
import { DemoStoreNotice } from "@/components/catalog/demo-store-notice";
import { ProductCard } from "@/components/catalog/product-card";
import { CART_COOKIE_NAME, readCartFromCookie } from "@/lib/cart";
import { PRODUCTS } from "@/lib/data/products";

export default async function CatalogPage() {
  const cookieStore = await cookies();
  const cart = readCartFromCookie(cookieStore.get(CART_COOKIE_NAME)?.value);
  const quantitiesByProductId = new Map(
    cart.items.map((item) => [item.productId, item.quantity]),
  );

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-6 sm:px-6 lg:py-8">
      <DemoStoreNotice />

      <section aria-labelledby="new-arrivals-heading" className="flex flex-col gap-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
            Featured
          </p>
          <h1
            id="new-arrivals-heading"
            className="mt-1.5 text-3xl font-bold tracking-tight text-[var(--foreground)]"
          >
            New Arrivals
          </h1>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PRODUCTS.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              quantity={quantitiesByProductId.get(product.id) ?? 0}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
