import Link from "next/link";
import Image from "next/image";
import { addToCartAction } from "./actions";
import { formatIdr, PRODUCTS } from "./lib/demo-store";

const FEATURED_PRODUCT = PRODUCTS[0];
const REGULAR_PRODUCTS = PRODUCTS.slice(1);

export default function CatalogPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-6 py-10 lg:py-12">
      <section className="grid gap-6 rounded-[var(--radius-2xl)] border border-[var(--line)] bg-[var(--background-elevated)] p-6 shadow-[var(--shadow-soft)] lg:grid-cols-[90px_1fr_0.95fr] lg:p-8">
        <div className="hidden items-center justify-center border-r border-[var(--line)] pr-5 lg:flex">
          <p className="[writing-mode:vertical-rl] text-[2rem] font-medium tracking-[0.08em] text-[var(--foreground)] [transform:rotate(180deg)]">
            Discover
          </p>
        </div>

        <div className="flex flex-col justify-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[var(--brand)]">New release</p>
          <h1 className="mt-2 max-w-xl font-[family-name:var(--font-display)] text-6xl leading-[0.9] tracking-[0.04em] text-[var(--foreground)] sm:text-7xl">
            NEW
            <span className="block text-[#b5bcc5]">COLLECTION</span>
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-[var(--muted)] sm:text-lg">
            A clean storefront demo that shows exactly how Furrchase sends products to NICEPAY hosted checkout.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <form action={addToCartAction}>
              <input type="hidden" name="productId" value={FEATURED_PRODUCT.id} />
              <button
                type="submit"
                className="cursor-pointer rounded-lg bg-[var(--brand)] px-5 py-3 text-sm font-semibold text-white hover:brightness-95 focus:outline-none focus:ring-2 focus:ring-[var(--brand)] focus:ring-offset-2 focus:ring-offset-white"
              >
                Buy now
              </button>
            </form>
            <Link
              href="/cart"
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--line)] bg-white px-5 py-3 text-sm font-semibold text-[var(--foreground)]"
            >
              <span aria-hidden="true">🛒</span>
              <span>View cart</span>
            </Link>
          </div>
        </div>

        <div className="flex items-center justify-center rounded-[var(--radius-xl)] bg-[linear-gradient(145deg,#f1f4f7,#dde5ed)] p-6">
          <div className="relative aspect-square w-full max-w-md overflow-hidden rounded-[1.4rem] bg-white shadow-lg">
            <Image
              src={FEATURED_PRODUCT.imageSrc}
              alt={FEATURED_PRODUCT.imageAlt}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 40vw"
            />
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[var(--muted)]">Latest products</p>
            <h2 className="mt-2 text-2xl font-bold text-[var(--foreground)] sm:text-3xl">The picks for Nicy fans</h2>
          </div>
          <div className="hidden min-w-52 items-center justify-between border-b border-[var(--line)] pb-2 text-sm text-[var(--muted)] sm:flex">
            <span>Sort by</span>
            <span aria-hidden="true">⌄</span>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {REGULAR_PRODUCTS.map((product) => (
            <article
              key={product.id}
              className="rounded-[var(--radius-xl)] border border-[var(--line)] bg-[var(--background-elevated)] p-5 shadow-[var(--shadow-soft)]"
            >
              <div className="relative aspect-square overflow-hidden rounded-[1.25rem] border border-[var(--line)] bg-[#f5f7fa]">
                <Image
                  src={product.imageSrc}
                  alt={product.imageAlt}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
              <div className="mt-4 flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-xl font-semibold text-[var(--foreground)]">{product.name}</h3>
                  <p className="mt-1 text-base font-medium text-[var(--brand)]">{formatIdr(product.price)}</p>
                </div>
                <span className="rounded-full border border-[var(--line)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
                  Nicy
                </span>
              </div>

              <form action={addToCartAction} className="mt-4">
                <input type="hidden" name="productId" value={product.id} />
                <button
                  type="submit"
                  className="cursor-pointer rounded-lg border border-[var(--line)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--brand)] hover:border-[var(--brand)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)] focus:ring-offset-2 focus:ring-offset-white"
                >
                  Add to cart
                </button>
              </form>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
