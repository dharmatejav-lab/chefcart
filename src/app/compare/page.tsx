import { SubmitButton } from "@/components/SubmitButton";
import Link from "next/link";
import { getProducts } from "@/lib/products";
import { inr, warrantyLabel } from "@/lib/format";
import { addToCart } from "@/app/actions";

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ ids?: string }> }) {
  const { ids } = await searchParams;
  const list = ids ? Array.from(new Set(ids.split(",").filter(Boolean))).slice(0, 3) : [];
  const products = await getProducts(list);

  if (products.length === 0) {
    return (
      <div className="container-x py-16 text-center">
        <h1 className="font-display text-3xl font-extrabold">Nothing to compare yet</h1>
        <p className="mt-2 text-muted">Tick “Compare” on up to 3 appliances, then come back here.</p>
        <Link href="/#shop" className="btn-primary mt-6">
          Browse appliances
        </Link>
      </div>
    );
  }

  const bestPrice = Math.min(...products.map((p) => p.price));
  const bestWarranty = Math.max(...products.map((p) => p.warrantyMonths));
  const rows: { label: string; cell: (p: (typeof products)[number]) => React.ReactNode }[] = [
    { label: "Price", cell: (p) => <Best on={p.price === bestPrice && products.length > 1} tag="Best price"><span className="font-display text-xl font-extrabold">{inr(p.price)}</span></Best> },
    { label: "Brand", cell: (p) => p.brand },
    { label: "Type", cell: (p) => p.type },
    { label: "Wattage", cell: (p) => <span className="font-mono font-semibold">{p.wattage} W</span> },
    { label: "Capacity", cell: (p) => <span className="font-mono font-semibold">{p.capacity}</span> },
    {
      label: "Warranty",
      cell: (p) => (
        <Best on={p.warrantyMonths === bestWarranty && products.length > 1} tag="Longest warranty" violet>
          <span className="font-mono font-semibold">{warrantyLabel(p.warrantyMonths)}</span>
        </Best>
      ),
    },
    { label: "Rating", cell: (p) => (p.rating ? `★ ${p.rating.toFixed(1)} (${p.reviewCount})` : "No reviews yet") },
    {
      label: "Stock",
      cell: (p) => <span className={p.stock < 1 ? "text-error" : "text-success"}>{p.stock < 1 ? "Out of stock" : "In stock"}</span>,
    },
  ];

  return (
    <div className="container-x py-8">
      <h1 className="font-display text-3xl font-extrabold">Compare appliances</h1>
      <p className="mt-1 text-muted">Best price and longest warranty are highlighted.</p>
      <div className="card mt-6 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr>
              <th className="sticky left-0 w-32 bg-surface p-4" />
              {products.map((p) => (
                <th key={p.id} className="p-4 align-top">
                  <Link href={`/products/${p.id}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.imageUrl} alt={p.name} className="mb-3 aspect-[4/3] w-full rounded-[16px] object-cover" />
                    <span className="font-display text-base font-bold hover:text-action">{p.name}</span>
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-t border-line">
                <th className="sticky left-0 bg-surface p-4 text-xs font-semibold uppercase tracking-wide text-muted">{r.label}</th>
                {products.map((p) => (
                  <td key={p.id} className="p-4">
                    {r.cell(p)}
                  </td>
                ))}
              </tr>
            ))}
            <tr className="border-t border-line">
              <th className="sticky left-0 bg-surface p-4" />
              {products.map((p) => (
                <td key={p.id} className="p-4">
                  <form action={addToCart}>
                    <input type="hidden" name="productId" value={p.id} />
                    <input type="hidden" name="back" value="/compare" />
                    <SubmitButton className="btn-primary w-full" disabled={p.stock < 1} pendingText="Adding…">
                      Add to cart
                    </SubmitButton>
                  </form>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Best({ on, tag, violet, children }: { on: boolean; tag: string; violet?: boolean; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      {children}
      {on && <span className={violet ? "badge-warranty block w-fit" : "badge-spec block w-fit"}>{tag}</span>}
    </div>
  );
}
