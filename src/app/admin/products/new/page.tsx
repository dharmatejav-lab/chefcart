import { requireAdmin } from "@/lib/auth";
import { createProduct } from "@/app/actions";
import { ProductForm } from "@/components/ProductForm";

export default async function NewProduct({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireAdmin();
  const { error } = await searchParams;
  return (
    <div className="container-x max-w-3xl py-8">
      <h1 className="mb-6 font-display text-3xl font-extrabold">Add appliance</h1>
      {error && <p className="notice-error mb-4">{error}</p>}
      <ProductForm action={createProduct} submitLabel="Add to store" />
    </div>
  );
}
