import { SubmitButton } from "@/components/SubmitButton";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ObjectId } from "mongodb";
import { getProduct } from "@/lib/products";
import { getUser } from "@/lib/auth";
import { getDb, toId, type OrderDoc, type ReviewDoc } from "@/lib/db";
import { inr, warrantyLabel, dateLabel } from "@/lib/format";
import { addToCart, submitReview } from "@/app/actions";
import { CompareToggle } from "@/components/Compare";
import { Stars } from "@/components/ProductCard";

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const p = await getProduct(id);
  if (!p) notFound();
  const db = await getDb();
  const pid = toId(id)!;
  const reviews = await db.collection<ReviewDoc>("reviews").find({ product_id: pid }).sort({ created_at: -1 }).toArray();
  const buyerRows = reviews.length
    ? await db
        .collection<OrderDoc>("orders")
        .find({ user_id: { $in: reviews.map((r) => r.user_id) }, "items.product_id": pid }, { projection: { user_id: 1 } })
        .toArray()
    : [];
  const verified = new Set(buyerRows.map((o) => o.user_id.toString()));
  const user = await getUser();
  const canReview = user
    ? !!(await db.collection<OrderDoc>("orders").findOne({ user_id: new ObjectId(user.id), "items.product_id": pid }))
    : false;
  const out = p.stock < 1;
  const specs: [string, string][] = [
    ["Brand", p.brand],
    ["Type", p.type],
    ["Wattage", `${p.wattage} W`],
    ["Capacity", p.capacity],
    ["Warranty", `${warrantyLabel(p.warrantyMonths)} (${p.warrantyMonths} months)`],
    ["Stock", out ? "Out of stock" : `${p.stock} units`],
  ];

  return (
    <div className="container-x py-8">
      <Link href="/#shop" className="text-sm font-semibold text-accent-deep hover:underline">
        ← All appliances
      </Link>
      <div className="mt-4 grid gap-8 lg:grid-cols-2">
        <div className="card overflow-hidden bg-surface">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.imageUrl} alt={p.name} className="aspect-[4/3] w-full object-cover" />
        </div>
        <div className="space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
              {p.brand} · {p.type}
            </p>
            <h1 className="font-display text-3xl font-extrabold md:text-4xl">{p.name}</h1>
            <div className="mt-2">
              <Stars rating={p.rating} count={p.reviewCount} />
            </div>
          </div>
          <p className="font-display text-4xl font-extrabold">{inr(p.price)}</p>
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-[16px] bg-action-tint p-4">
              <p className="font-mono text-xl font-semibold text-action-deep">{p.wattage}W</p>
              <p className="text-xs text-muted">Wattage</p>
            </div>
            <div className="rounded-[16px] bg-action-tint p-4">
              <p className="font-mono text-xl font-semibold text-action-deep">{p.capacity}</p>
              <p className="text-xs text-muted">Capacity</p>
            </div>
            <div className="rounded-[16px] bg-accent-tint p-4">
              <p className="font-mono text-xl font-semibold text-accent-deep">{warrantyLabel(p.warrantyMonths)}</p>
              <p className="text-xs text-muted">Warranty</p>
            </div>
          </div>
          <p className="text-muted">{p.description}</p>
          {error && <p className="notice-error">{error}</p>}
          <form action={addToCart} className="flex flex-wrap items-end gap-3">
            <input type="hidden" name="productId" value={p.id} />
            <input type="hidden" name="back" value={`/products/${p.id}`} />
            <div>
              <label className="label" htmlFor="quantity">
                Quantity
              </label>
              <input id="quantity" name="quantity" type="number" min={1} defaultValue={1} className="input w-24" disabled={out} />
            </div>
            <SubmitButton className="btn-primary" disabled={out} pendingText="Adding…">
              {out ? "Out of stock" : "Add to cart"}
            </SubmitButton>
            <SubmitButton className="btn-ghost" name="buyNow" value="1" disabled={out} pendingText="One moment…">
              Buy now
            </SubmitButton>
            <CompareToggle id={p.id} />
          </form>
          <div className="card p-5">
            <h2 className="mb-3 font-display text-lg font-bold">Technical specs</h2>
            <dl className="divide-y divide-line text-sm">
              {specs.map(([k, v]) => (
                <div key={k} className="flex justify-between py-2">
                  <dt className="text-muted">{k}</dt>
                  <dd className="font-mono font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-extrabold">Reviews</h2>
        <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-3">
            {reviews.length === 0 && <p className="card p-6 text-muted">No reviews yet. Buyers can review after their order.</p>}
            {reviews.map((r) => (
              <div key={r._id.toString()} className="card p-5">
                <div className="flex items-center justify-between">
                  <p className="flex flex-wrap items-center gap-2 font-semibold">
                    {r.user_name}
                    {verified.has(r.user_id.toString()) && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2.5 py-0.5 text-[11px] font-semibold text-success">
                        ✓ Verified buyer
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-muted">{dateLabel(r.created_at)}</p>
                </div>
                <p className="text-action">{"★".repeat(r.rating)}<span className="text-line">{"★".repeat(5 - r.rating)}</span></p>
                <p className="mt-1 text-sm">{r.text}</p>
              </div>
            ))}
          </div>
          <div className="card h-fit p-5">
            <h3 className="font-display font-bold">Write a review</h3>
            {!user ? (
              <p className="mt-2 text-sm text-muted">
                <Link href={`/login?next=/products/${p.id}`} className="font-semibold text-action-deep underline">
                  Log in
                </Link>{" "}
                to review.
              </p>
            ) : !canReview ? (
              <p className="mt-2 text-sm text-muted">Only buyers of this appliance can review it.</p>
            ) : (
              <form action={submitReview} className="mt-3 space-y-3">
                <input type="hidden" name="productId" value={p.id} />
                <select name="rating" className="input" defaultValue="5" aria-label="Rating">
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} star{n > 1 ? "s" : ""}
                    </option>
                  ))}
                </select>
                <textarea name="text" rows={3} className="input" placeholder="What did you think?" required />
                <SubmitButton className="btn-primary w-full" pendingText="Saving…">Submit review</SubmitButton>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
