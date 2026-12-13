import { SubmitButton } from "@/components/SubmitButton";
import Link from "next/link";
import type { Product } from "@/lib/products";
import { inr, warrantyLabel } from "@/lib/format";
import { addToCart } from "@/app/actions";
import { CompareToggle } from "./Compare";

export function Stars({ rating, count }: { rating: number | null; count: number }) {
  if (!rating) return <span className="text-xs text-muted">No reviews yet</span>;
  return (
    <span className="text-xs text-muted">
      <span className="text-action">★</span> {rating.toFixed(1)} ({count})
    </span>
  );
}

export function ProductCard({ p }: { p: Product }) {
  const out = p.stock < 1;
  return (
    <article className="card flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
      <Link href={`/products/${p.id}`} className="relative block bg-surface">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.imageUrl} alt={p.name} className="aspect-[4/3] w-full object-cover" loading="lazy" />
        {out && (
          <span className="absolute left-3 top-3 rounded-full bg-error px-3 py-1 text-xs font-semibold text-white">Out of stock</span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            {p.brand} · {p.type}
          </p>
          <Link href={`/products/${p.id}`} className="font-display text-lg font-bold leading-snug hover:text-action">
            {p.name}
          </Link>
          <div className="mt-1">
            <Stars rating={p.rating} count={p.reviewCount} />
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <span className="badge-spec">{p.wattage}W</span>
          <span className="badge-spec">{p.capacity}</span>
          <span className="badge-warranty">{warrantyLabel(p.warrantyMonths)} warranty</span>
        </div>
        <div className="mt-auto flex items-end justify-between gap-2">
          <div>
            <p className="font-display text-2xl font-extrabold">{inr(p.price)}</p>
            <p className={`text-xs font-semibold ${out ? "text-error" : p.stock <= 5 ? "text-action-deep" : "text-success"}`}>
              {out ? "Out of stock" : p.stock <= 5 ? `Only ${p.stock} left` : "In stock"}
            </p>
          </div>
          <CompareToggle id={p.id} />
        </div>
        <form action={addToCart}>
          <input type="hidden" name="productId" value={p.id} />
          <input type="hidden" name="back" value="/" />
          <SubmitButton className="btn-primary w-full" disabled={out} pendingText="Adding…">
            {out ? "Unavailable" : "Add to cart"}
          </SubmitButton>
        </form>
      </div>
    </article>
  );
}
