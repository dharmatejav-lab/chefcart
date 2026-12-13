import { PRODUCT_TYPES, type ProductDoc } from "@/lib/db";

export function ProductForm({
  action,
  product,
  submitLabel,
}: {
  action: (fd: FormData) => Promise<void>;
  product?: ProductDoc;
  submitLabel: string;
}) {
  return (
    <form action={action} className="card grid gap-4 p-6 sm:grid-cols-2">
      {product && <input type="hidden" name="id" value={product._id.toString()} />}
      <div className="sm:col-span-2">
        <label className="label" htmlFor="name">
          Name
        </label>
        <input id="name" name="name" className="input" defaultValue={product?.name} required />
      </div>
      <div>
        <label className="label" htmlFor="type">
          Type
        </label>
        <select id="type" name="type" className="input" defaultValue={product?.type ?? PRODUCT_TYPES[0]}>
          {PRODUCT_TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="brand">
          Brand
        </label>
        <input id="brand" name="brand" className="input" defaultValue={product?.brand} required />
      </div>
      <div>
        <label className="label" htmlFor="wattage">
          Wattage (W)
        </label>
        <input id="wattage" name="wattage" type="number" min={1} className="input" defaultValue={product?.wattage} required />
      </div>
      <div>
        <label className="label" htmlFor="capacity">
          Capacity (e.g. 4.2 L)
        </label>
        <input id="capacity" name="capacity" className="input" defaultValue={product?.capacity} required />
      </div>
      <div>
        <label className="label" htmlFor="warranty_months">
          Warranty (months)
        </label>
        <input id="warranty_months" name="warranty_months" type="number" min={1} step={1} className="input" defaultValue={product?.warranty_months} required />
      </div>
      <div>
        <label className="label" htmlFor="price">
          Price (₹)
        </label>
        <input id="price" name="price" type="number" min={1} className="input" defaultValue={product?.price} required />
      </div>
      <div>
        <label className="label" htmlFor="stock">
          Stock
        </label>
        <input id="stock" name="stock" type="number" min={0} step={1} className="input" defaultValue={product?.stock} required />
      </div>
      <div>
        <label className="label" htmlFor="image_url">
          Image URL
        </label>
        <input id="image_url" name="image_url" className="input" defaultValue={product?.image_url} placeholder="https://… or /img/air-fryers.svg" />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="description">
          Description
        </label>
        <textarea id="description" name="description" rows={3} className="input" defaultValue={product?.description} />
      </div>
      <div className="sm:col-span-2">
        <button className="btn-primary">{submitLabel}</button>
      </div>
    </form>
  );
}
