import { SubmitButton } from "@/components/SubmitButton";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getCart } from "@/lib/cart";
import { inr, warrantyLabel } from "@/lib/format";
import { EXTENDED_WARRANTY_PRICE } from "@/lib/db";
import { updateCartItem } from "@/app/actions";

export default async function CartPage({ searchParams }: { searchParams: Promise<{ notice?: string; error?: string }> }) {
  const { notice, error } = await searchParams;
  const user = await requireUser("/cart");
  const cart = await getCart(user.id);

  if (cart.lines.length === 0) {
    return (
      <div className="container-x py-16 text-center">
        <h1 className="font-display text-3xl font-extrabold">Your cart is empty</h1>
        <p className="mt-2 text-muted">Add an appliance and it will wait for you here.</p>
        <Link href="/#shop" className="btn-primary mt-6">
          Browse appliances
        </Link>
      </div>
    );
  }

  return (
    <div className="container-x py-8">
      <h1 className="font-display text-3xl font-extrabold">Your cart</h1>
      {notice && <p className="notice-ok mt-4">{notice}</p>}
      {error && <p className="notice-error mt-4">{error}</p>}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          {cart.lines.map((l) => (
            <div key={l.itemId} className="card flex flex-col gap-4 p-4 sm:flex-row">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={l.imageUrl} alt={l.name} className="aspect-[4/3] w-full rounded-[16px] object-cover sm:w-40" />
              <div className="flex-1 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">{l.brand}</p>
                <Link href={`/products/${l.productId}`} className="font-display text-lg font-bold hover:text-action">
                  {l.name}
                </Link>
                <p className="text-sm text-muted">
                  {inr(l.unitPrice)} each · <span className="font-mono">{warrantyLabel(l.warrantyMonths)}</span> warranty
                </p>
                {l.quantity >= l.stock && <p className="text-xs font-semibold text-action-deep">Max available stock reached ({l.stock}).</p>}
                <div className="flex flex-wrap items-center gap-2">
                  <form action={updateCartItem} className="flex items-center gap-1">
                    <input type="hidden" name="itemId" value={l.itemId} />
                    <SubmitButton name="action" value="dec" className="btn-ghost h-9 w-9 !p-0" aria-label="Decrease quantity" pendingText="…">
                      −
                    </SubmitButton>
                    <span className="w-8 text-center font-mono font-semibold">{l.quantity}</span>
                    <SubmitButton name="action" value="inc" className="btn-ghost h-9 w-9 !p-0" aria-label="Increase quantity" disabled={l.quantity >= l.stock} pendingText="…">
                      +
                    </SubmitButton>
                  </form>
                  <form action={updateCartItem}>
                    <input type="hidden" name="itemId" value={l.itemId} />
                    <SubmitButton name="action" value="remove" className="px-3 text-sm font-semibold text-error hover:underline" pendingText="Removing…">
                      Remove
                    </SubmitButton>
                  </form>
                </div>
                <form action={updateCartItem}>
                  <input type="hidden" name="itemId" value={l.itemId} />
                  <SubmitButton
                    pendingText="Updating…"
                    name="action"
                    value="warranty"
                    className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
                      l.extendedWarranty ? "bg-accent text-white" : "bg-accent-tint text-accent-deep"
                    }`}
                  >
                    {l.extendedWarranty ? "✓ " : "+ "}Extended warranty (+1 yr) · {inr(EXTENDED_WARRANTY_PRICE)} each
                  </SubmitButton>
                </form>
              </div>
              <p className="font-display text-xl font-extrabold sm:text-right">{inr(l.lineTotal)}</p>
            </div>
          ))}
        </div>
        <aside className="card h-fit space-y-3 p-6">
          <h2 className="font-display text-lg font-bold">Order summary</h2>
          <div className="flex justify-between text-sm">
            <span className="text-muted">Subtotal ({cart.count} items)</span>
            <span>{inr(cart.subtotal)}</span>
          </div>
          {cart.extendedTotal > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-muted">Extended warranty</span>
              <span>{inr(cart.extendedTotal)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-line pt-3 font-display text-xl font-extrabold">
            <span>Total</span>
            <span>{inr(cart.total)}</span>
          </div>
          <p className="text-xs text-muted">No delivery charge or tax. Totals are calculated on the server.</p>
          <Link href="/checkout" className="btn-primary w-full">
            Checkout
          </Link>
        </aside>
      </div>
    </div>
  );
}
