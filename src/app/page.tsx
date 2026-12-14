import Link from "next/link";
import { listBrands, listProducts } from "@/lib/products";
import { PRODUCT_TYPES } from "@/lib/db";
import { ProductCard } from "@/components/ProductCard";

type SP = { [k: string]: string | string[] | undefined };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const num = (v: string) => (v !== "" && !Number.isNaN(Number(v)) ? Number(v) : undefined);

export default async function Home({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = one(sp.q);
  const type = one(sp.type);
  const brand = one(sp.brand);
  const min = one(sp.min);
  const max = one(sp.max);
  const sort = one(sp.sort);
  const error = one(sp.error);
  const [products, brands] = await Promise.all([
    listProducts({ q, type, brand, min: num(min), max: num(max), sort }),
    listBrands(),
  ]);
  const filtered = Boolean(q || type || brand || min || max);
  const chip = (label: string, value: string) => {
    const params = new URLSearchParams();
    if (value) params.set("type", value);
    const active = type === value;
    return (
      <Link
        key={label}
        href={`/?${params.toString()}#shop`}
        className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
          active ? "bg-action text-white" : "border border-line bg-white hover:bg-action-tint"
        }`}
      >
        {label}
      </Link>
    );
  };

  return (
    <>
      <section className="container-x pt-6">
        <div className="rounded-[32px] bg-gradient-to-br from-action to-accent p-8 text-white md:p-14">
          <p className="mb-3 inline-block rounded-full bg-white/20 px-3 py-1 font-mono text-xs">WARRANTY-FIRST KITCHEN STORE</p>
          <h1 className="font-display text-4xl font-extrabold leading-tight md:text-6xl">
            Cook louder.
            <br />
            Crisp faster.
          </h1>
          <p className="mt-4 max-w-xl text-white/90 md:text-lg">
            Compare wattage, capacity and warranty side by side before you buy. Every order lands in your Warranty Vault with the
            exact end date.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#shop" className="btn bg-white text-action-deep hover:bg-action-tint">
              Shop appliances
            </a>
            <Link href="/compare" className="btn border border-white/60 text-white hover:bg-white/10">
              Compare up to 3
            </Link>
          </div>
        </div>
      </section>

      <section id="shop" className="container-x pt-10">
        <div className="mb-6 flex flex-wrap gap-2">
          {chip("All", "")}
          {PRODUCT_TYPES.map((t) => chip(t, t))}
        </div>

        {error && <p className="notice-error mb-4">{error}</p>}

        <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
          <form key={`${q}|${type}|${brand}|${min}|${max}|${sort}`} action="/" className="card h-fit space-y-4 bg-surface p-5">
            <h2 className="font-display text-lg font-bold">Filters</h2>
            <div>
              <label className="label" htmlFor="q">
                Search
              </label>
              <input id="q" name="q" defaultValue={q} placeholder="Name, brand…" className="input" />
            </div>
            <div>
              <label className="label" htmlFor="type">
                Type
              </label>
              <select id="type" name="type" defaultValue={type} className="input">
                <option value="">All types</option>
                {PRODUCT_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="brand">
                Brand
              </label>
              <select id="brand" name="brand" defaultValue={brand} className="input">
                <option value="">All brands</option>
                {brands.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </div>
            <div>
              <span className="label">Price (₹)</span>
              <div className="flex gap-2">
                <input name="min" type="number" min={0} defaultValue={min} placeholder="Min" className="input" aria-label="Minimum price" />
                <input name="max" type="number" min={0} defaultValue={max} placeholder="Max" className="input" aria-label="Maximum price" />
              </div>
            </div>
            <div>
              <label className="label" htmlFor="sort">
                Sort by
              </label>
              <select id="sort" name="sort" defaultValue={sort} className="input">
                <option value="">Featured</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="rating">Top rated</option>
                <option value="warranty">Longest warranty</option>
              </select>
            </div>
            <button className="btn-primary w-full">Apply filters</button>
            {filtered && (
              <Link href="/#shop" className="block text-center text-sm font-semibold text-accent-deep hover:underline">
                Clear all
              </Link>
            )}
          </form>

          <div>
            <p className="mb-4 text-sm text-muted">
              {products.length} appliance{products.length === 1 ? "" : "s"}
              {type && ` in ${type}`}
            </p>
            {products.length === 0 ? (
              <div className="card p-10 text-center">
                <p className="font-display text-xl font-bold">Nothing matches those filters</p>
                <p className="mt-1 text-muted">Try a wider price range or clear the filters.</p>
                <Link href="/#shop" className="btn-primary mt-4">
                  Clear filters
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 min-[520px]:grid-cols-2 xl:grid-cols-3">
                {products.map((p) => (
                  <ProductCard key={p.id} p={p} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
