"use client";

import { useState, type FormEvent } from "react";

type CheckoutFormProps = {
  payload: string;
};

export function CheckoutForm({ payload }: CheckoutFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({ payload }),
      });

      const result = await response.json();
      if (!response.ok || !result?.ok) {
        throw new Error(result?.error?.resultMsg || result?.message || "Checkout request failed");
      }

      if (result.redirectUrl) {
        window.location.assign(result.redirectUrl);
        return;
      }

      throw new Error("No redirect URL returned by NICEPAY");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout request failed");
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5 flex flex-col items-end gap-3">
      <input type="hidden" name="payload" value={payload} />
      {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}
      <button
        type="submit"
        disabled={isSubmitting}
        className="cursor-pointer rounded-lg bg-[var(--brand)] px-5 py-3 text-sm font-semibold text-white transition hover:brightness-95 focus:outline-none focus:ring-2 focus:ring-[var(--brand)] focus:ring-offset-2 focus:ring-offset-white disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isSubmitting ? "Processing..." : "Checkout with NICEPAY"}
      </button>
    </form>
  );
}
