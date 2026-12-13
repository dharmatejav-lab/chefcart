import { requireAdmin } from "@/lib/auth";
import { getDb, type OrderDoc, type UserDoc } from "@/lib/db";
import { dateLabel, inr } from "@/lib/format";

export default async function AdminOrders() {
  await requireAdmin();
  const db = await getDb();
  const orders = await db.collection<OrderDoc>("orders").find().sort({ created_at: -1 }).limit(200).toArray();
  const users = await db
    .collection<UserDoc>("users")
    .find({ _id: { $in: orders.map((o) => o.user_id) } })
    .toArray();
  const byId = new Map(users.map((u) => [u._id.toString(), u]));
  return (
    <div className="container-x py-8">
      <h1 className="font-display text-3xl font-extrabold">Orders ({orders.length})</h1>
      <div className="mt-6 space-y-4">
        {orders.length === 0 && <p className="card p-6 text-muted">No orders yet.</p>}
        {orders.map((o) => {
          const u = byId.get(o.user_id.toString());
          return (
            <section key={o._id.toString()} className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-mono font-semibold">#{o._id.toString().slice(-8).toUpperCase()}</span>
                <span>{u ? `${u.name} · ${u.email}` : "Unknown user"}</span>
                <span className="text-muted">{dateLabel(o.created_at)}</span>
                <span className="rounded-full bg-success/10 px-3 py-1 text-xs font-semibold text-success">{o.status}</span>
                <span className="font-display text-lg font-extrabold">{inr(o.total)}</span>
              </div>
              <ul className="mt-3 divide-y divide-line text-sm">
                {o.items.map((it, i) => (
                  <li key={i} className="flex justify-between py-2">
                    <span>
                      {it.name} × {it.quantity}
                    </span>
                    <span className="font-mono text-accent-deep">warranty to {dateLabel(it.warranty_end_date)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-muted">
                {o.address.full_name}, {o.address.phone}, {o.address.line1}, {o.address.city} {o.address.pin}
              </p>
            </section>
          );
        })}
      </div>
    </div>
  );
}
