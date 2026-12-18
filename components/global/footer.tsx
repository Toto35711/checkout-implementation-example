import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-8 border-t border-[var(--line)] bg-white">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 lg:flex-row lg:items-start lg:justify-between lg:gap-12">
        <div className="max-w-xl">
          <p className="text-2xl font-bold tracking-tight">NICE SHOP®</p>
          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
            This sample store showcases how a polished shopping experience can look and
            feel with NICEPAY. Browse the Nicy collection, build your cart, and preview
            the checkout journey. This is a demo environment: checkout is not connected
            to live payment processing, and no real orders or payments will be created.
          </p>
          <div className="mt-6 flex items-center justify-between gap-4 rounded-xl border border-[var(--line)] px-5 py-4">
            <p className="text-sm font-semibold">Ready to integrate with us?</p>
            <Link
              href="https://nicepay.co.id/contact-sales/"
              target="_blank"
              className="shrink-0 rounded-lg bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white transition hover:brightness-95"
            >
              Contact Sales
            </Link>
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-[var(--muted)] sm:gap-8 lg:shrink-0">
          <Link
            href="https://docs.nicepay.co.id/en"
            target="_blank"
            className="hover:text-[var(--foreground)]"
          >
            NICEPAY Docs
          </Link>
          <Link
            href="https://github.com/Toto35711/checkout-implementation-example"
            target="_blank"
            className="hover:text-[var(--foreground)]"
          >
            GitHub
          </Link>
          <Link
            href="https://docs.nicepay.co.id/en/nicepay-api-checkout"
            target="_blank"
            className="hover:text-[var(--foreground)]"
          >
            Checkout API
          </Link>
        </nav>
      </div>
    </footer>
  );
}
