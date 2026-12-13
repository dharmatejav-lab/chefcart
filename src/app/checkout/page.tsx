import { SubmitButton } from "@/components/SubmitButton";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getCart } from "@/lib/cart";
import { inr } from "@/lib/format";
import { placeOrder } from "@/app/actions";
import { LocationFill } from "@/components/LocationFill";

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireUser("/checkout");
  const { error } = await searchParams;
  const cart = await getCart(user.id);

  if (cart.lines.length === 0) {
    return (
      <div className="container-x py-16 text-center">
        <h1 className="font-display text-3xl font-extrabold">Nothing to check out</h1>
        <p className="mt-2 text-muted">Your cart is empty, so checkout is blocked.</p>
        {error && <p className="notice-error mx-auto mt-4 max-w-md">{error}</p>}
        <Link href="/#shop" className="btn-primary mt-6">
          Browse appliances
        </Link>
      </div>
    );
  }

  return (
    <div className="container-x py-8">
      <h1 className="font-display text-3xl font-extrabold">Checkout</h1>
      <form action={placeOrder} className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          {error && <p className="notice-error">{error}</p>}
          <section className="card space-y-4 p-6">
            <h2 className="font-display text-lg font-bold">Delivery address</h2>
            <LocationFill />
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="full_name">
                  Full name
                </label>
                <input id="full_name" name="full_name" defaultValue={user.name} className="input" required />
              </div>
              <div>
                <label className="label" htmlFor="phone">
                  Phone
                </label>
                <input id="phone" name="phone" type="tel" className="input" placeholder="10-digit mobile" required />
              </div>
            </div>
            <div>
              <label className="label" htmlFor="line1">
                Address
              </label>
              <input id="line1" name="line1" className="input" placeholder="House, street, area" required />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="city">
                  City
                </label>
                <input id="city" name="city" className="input" required />
              </div>
              <div>
                <label className="label" htmlFor="pin">
                  PIN code
                </label>
                <input id="pin" name="pin" inputMode="numeric" maxLength={6} className="input" required />
              </div>
            </div>
          </section>
          <section className="card space-y-2 p-6">
            <h2 className="font-display text-lg font-bold">Payment</h2>
            <div className="rounded-[16px] border border-dashed border-action bg-action-tint p-4 text-sm">
              <p className="font-semibold text-action-deep">Fake payment · demo only</p>
              <p className="mt-1 text-muted">No card, UPI or bank details are collected and no real money moves. Placing the order marks it “Paid (demo)”.</p>
            </div>
          </section>
        </div>
        <aside className="card h-fit space-y-3 p-6">
          <h2 className="font-display text-lg font-bold">Order summary</h2>
          <ul className="divide-y divide-line text-sm">
            {cart.lines.map((l) => (
              <li key={l.itemId} className="flex justify-between gap-3 py-2">
                <span>
                  {l.name} × {l.quantity}
                  {l.extendedWarranty && <span className="block text-xs text-accent-deep">+ extended warranty</span>}
                </span>
                <span className="font-semibold">{inr(l.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-between border-t border-line pt-3 font-display text-xl font-extrabold">
            <span>Total</span>
            <span>{inr(cart.total)}</span>
          </div>
          <SubmitButton className="btn-primary w-full" pendingText="Placing your order…">Place order (demo payment)</SubmitButton>
          <Link href="/cart" className="block text-center text-sm font-semibold text-accent-deep hover:underline">
            Back to cart
          </Link>
        </aside>
      </form>
    </div>
  );
}
