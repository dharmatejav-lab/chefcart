import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getDb, type ProductDoc } from "@/lib/db";
import { inr, warrantyLabel } from "@/lib/format";

export default async function AdminProducts({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { saved } = await searchParams;
  const db = await getDb();
  const products = await db.collection<ProductDoc>("products").find().sort({ created_at: -1 }).toArray();
  return (
    <div className="container-x py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-extrabold">Products ({products.length})</h1>
        <Link href="/admin/products/new" className="btn-primary">
          Add appliance
        </Link>
      </div>
      {saved && <p className="notice-ok mt-4">Saved. The change is live in the store.</p>}
      <div className="card mt-6 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-surface text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Type</th>
              <th className="p-3">Brand</th>
              <th className="p-3">Watts</th>
              <th className="p-3">Capacity</th>
              <th className="p-3">Warranty</th>
              <th className="p-3">Price</th>
              <th className="p-3">Stock</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id.toString()} className="border-t border-line">
                <td className="p-3 font-semibold">{p.name}</td>
                <td className="p-3">{p.type}</td>
                <td className="p-3">{p.brand}</td>
                <td className="p-3 font-mono">{p.wattage}</td>
                <td className="p-3 font-mono">{p.capacity}</td>
                <td className="p-3 font-mono">{warrantyLabel(p.warranty_months)}</td>
                <td className="p-3">{inr(p.price)}</td>
                <td className={`p-3 font-mono ${p.stock < 1 ? "text-error" : ""}`}>{p.stock}</td>
                <td className="p-3">
                  <Link href={`/admin/products/${p._id.toString()}`} className="font-semibold text-action-deep hover:underline">
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
