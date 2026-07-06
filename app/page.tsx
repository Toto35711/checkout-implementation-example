import Link from "next/link";
import Image from "next/image";
import { addToCartAction } from "./actions";
import { formatIdr, PRODUCTS } from "./lib/demo-store";

const FEATURED_PRODUCT = PRODUCTS[0];
const REGULAR_PRODUCTS = PRODUCTS.slice(1);

export default function CatalogPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-6 py-10 lg:py-12">
      <section className="grid gap-6 rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-sm lg:grid-cols-[1.15fr_0.85fr] lg:p-8">
        <div className="flex flex-col justify-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#0f5132]">Featured drop</p>
          <h1 className="mt-3 max-w-xl text-4xl font-black tracking-tight text-zinc-950 sm:text-5xl">
            Grab the limited Nicy tee before it sells out
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-zinc-600 sm:text-lg">
            A store-style demo page for showing how Furrchase sends a cart to NICEPAY hosted checkout.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <form action={addToCartAction}>
              <input type="hidden" name="productId" value={FEATURED_PRODUCT.id} />
              <button
                type="submit"
                className="rounded-full bg-[#0f5132] px-5 py-3 text-sm font-semibold text-white cursor-pointer hover:bg-[#0c3e27] focus:outline-none focus:ring-2 focus:ring-[#0f5132] focus:ring-offset-2 focus:ring-offset-white"
              >
                Buy now
              </button>
            </form>
            <Link
              href="/cart"
              className="inline-flex items-center gap-2 rounded-full border border-zinc-300 px-5 py-3 text-sm font-semibold text-zinc-800"
            >
              <span aria-hidden="true">🛒</span>
              <span>View cart</span>
            </Link>
          </div>
        </div>

        <div className="flex items-center justify-center rounded-[1.75rem] bg-[#f7f3ec] p-6">
          <div className="relative aspect-square w-full max-w-md overflow-hidden rounded-[1.5rem] bg-white shadow-lg">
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
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-zinc-500">Featured section</p>
            <h2 className="mt-2 text-2xl font-bold text-zinc-950 sm:text-3xl">The picks for Nicy fans</h2>
          </div>
          <p className="hidden text-sm text-zinc-500 sm:block">Six more items from the Furrchase shelf</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {REGULAR_PRODUCTS.map((product) => (
            <article key={product.id} className="rounded-[1.75rem] border border-zinc-200 bg-white p-5 shadow-sm">
              <div className="relative aspect-square overflow-hidden rounded-[1.25rem] border border-zinc-200 bg-zinc-50">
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
                  <h3 className="text-xl font-semibold text-zinc-950">{product.name}</h3>
                  <p className="mt-1 text-base font-medium text-[#0f5132]">{formatIdr(product.price)}</p>
                </div>
                <span className="rounded-full border border-zinc-200 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
                  Nicy
                </span>
              </div>

              <form action={addToCartAction} className="mt-4">
                <input type="hidden" name="productId" value={product.id} />
                <button
                  type="submit"
                  className="rounded-full bg-[#0f5132] px-4 py-2.5 text-sm font-semibold text-white cursor-pointer hover:bg-[#0c3e27] focus:outline-none focus:ring-2 focus:ring-[#0f5132] focus:ring-offset-2 focus:ring-offset-white"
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
