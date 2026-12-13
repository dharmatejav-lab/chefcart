import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getDb, type OrderDoc, type ProductDoc } from "@/lib/db";

export default async function AdminHome() {
  await requireAdmin();
  const db = await getDb();
  const [products, orders, low] = await Promise.all([
    db.collection<ProductDoc>("products").countDocuments(),
    db.collection<OrderDoc>("orders").countDocuments(),
    db.collection<ProductDoc>("products").countDocuments({ stock: { $lte: 5 } }),
  ]);
  const tiles = [
    { label: "Products", value: products, href: "/admin/products" },
    { label: "Orders", value: orders, href: "/admin/orders" },
    { label: "Low stock (≤5)", value: low, href: "/admin/products" },
  ];
  return (
    <div className="container-x py-8">
      <h1 className="font-display text-3xl font-extrabold">Admin</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {tiles.map((t) => (
          <Link key={t.label} href={t.href} className="card p-6 transition hover:shadow-lg">
            <p className="font-mono text-4xl font-semibold text-action-deep">{t.value}</p>
            <p className="text-sm text-muted">{t.label}</p>
          </Link>
        ))}
      </div>
      <div className="mt-6 flex gap-3">
        <Link href="/admin/products/new" className="btn-primary">
          Add appliance
        </Link>
        <Link href="/admin/orders" className="btn-ghost">
          View orders
        </Link>
      </div>
    </div>
  );
}
