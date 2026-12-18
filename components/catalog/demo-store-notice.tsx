export function DemoStoreNotice() {
  return (
    <section
      aria-label="Demo store notice"
      className="flex items-center gap-3 rounded-lg border border-[var(--line)] bg-[var(--background-elevated)] px-4 py-3.5 sm:px-5"
    >
      <span aria-hidden="true" className="shrink-0 text-xl leading-none">
        🎁
      </span>
      <p className="text-sm leading-6 text-[var(--foreground)] sm:text-base">
        Welcome to NICEPAY Demo Store. This is just a store for testing purposes only. No real
        transactions will be processed.
      </p>
    </section>
  );
}
