"use client";

import Link from "next/link";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="container-x py-20 text-center">
      <p className="font-mono text-sm text-error">Something went wrong</p>
      <h1 className="mt-2 font-display text-3xl font-extrabold">We couldn&apos;t finish that</h1>
      <p className="mx-auto mt-2 max-w-md text-muted">
        This is usually a brief connection hiccup. Your cart is safe. Try again, or head back to your cart.
      </p>
      {error.digest && <p className="mt-2 font-mono text-xs text-muted">ref {error.digest}</p>}
      <div className="mt-6 flex justify-center gap-3">
        <button onClick={reset} className="btn-primary">
          Try again
        </button>
        <Link href="/cart" className="btn-ghost">
          Back to cart
        </Link>
      </div>
    </div>
  );
}
