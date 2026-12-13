import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getDb, toId, type ProductDoc } from "@/lib/db";
import { updateProduct } from "@/app/actions";
import { ProductForm } from "@/components/ProductForm";

export default async function EditProduct({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const { error } = await searchParams;
  const oid = toId(id);
  if (!oid) notFound();
  const db = await getDb();
  const product = await db.collection<ProductDoc>("products").findOne({ _id: oid });
  if (!product) notFound();
  return (
    <div className="container-x max-w-3xl py-8">
      <h1 className="mb-6 font-display text-3xl font-extrabold">Edit {product.name}</h1>
      {error && <p className="notice-error mb-4">{error}</p>}
      <ProductForm action={updateProduct} product={product} submitLabel="Save changes" />
    </div>
  );
}
