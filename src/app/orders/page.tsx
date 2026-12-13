import Link from "next/link";
import { ObjectId } from "mongodb";
import { requireUser } from "@/lib/auth";
import { getDb, type OrderDoc } from "@/lib/db";
import { dateLabel, inr } from "@/lib/format";

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ placed?: string }> }) {
  const user = await requireUser("/orders");
  const { placed } = await searchParams;
  const db = await getDb();
  const orders = await db
    .collection<OrderDoc>("orders")
    .find({ user_id: new ObjectId(user.id) })
    .sort({ created_at: -1 })
    .toArray();

  return (
    <div className="container-x py-8">
      <h1 className="font-display text-3xl font-extrabold">Warranty Vault</h1>
      <p className="mt-1 text-muted">Every order, with the warranty end date for each item.</p>
      {placed && <p className="notice-ok mt-4">Order placed (demo payment). Your warranty dates are saved below.</p>}
      {orders.length === 0 ? (
        <div className="card mt-6 p-10 text-center">
          <p className="font-display text-xl font-bold">No orders yet</p>
          <Link href="/#shop" className="btn-primary mt-4">
            Start shopping
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {orders.map((o) => (
            <section key={o._id.toString()} className="card p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                <p className="font-mono text-sm font-semibold">#{o._id.toString().slice(-8).toUpperCase()}</p>
                <p className="text-sm text-muted">{dateLabel(o.created_at)}</p>
                <span className="rounded-full bg-success/10 px-3 py-1 text-xs font-semibold text-success">{o.status}</span>
                <p className="font-display text-lg font-extrabold">{inr(o.total)}</p>
              </div>
              <ul className="divide-y divide-line">
                {o.items.map((it, i) => (
                  <li key={i} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      <Link href={`/products/${it.product_id.toString()}`} className="font-semibold hover:text-action">
                        {it.name}
                      </Link>
                      <p className="text-sm text-muted">
                        {it.quantity} × {inr(it.price_at_purchase)}
                        {it.extended_warranty && " · extended warranty"}
                      </p>
                    </div>
                    <div className="rounded-[16px] bg-accent-tint px-4 py-2 text-right">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-accent-deep">Warranty ends</p>
                      <p className="font-mono text-lg font-semibold text-accent-deep">{dateLabel(it.warranty_end_date)}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-muted">
                Ship to: {o.address.full_name}, {o.address.line1}, {o.address.city} {o.address.pin}
              </p>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
