import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { getProductById, listCategories } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) notFound();

  const [product, categories] = await Promise.all([
    getProductById(numericId),
    listCategories(),
  ]);

  if (!product) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/products" className="text-[11px] text-muted hover:text-wine">
          ← المنتجات
        </Link>
        <h1 className="mt-2 font-serif text-3xl text-ink">تعديل المنتج</h1>
        <p className="mt-1 text-sm text-ink/55" dir="ltr">
          {product.name}
        </p>
      </div>

      <ProductForm
        categories={categories.map((category) => ({ id: category.id, name: category.name }))}
        product={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          categoryId: product.categoryId,
          price: product.price,
          compareAtPrice: product.compareAtPrice,
          description: product.description,
          details: product.details,
          imageUrl: product.imageUrl,
          badge: product.badge ?? "",
          stock: product.stock,
          featured: product.featured,
          isActive: product.isActive,
        }}
      />
    </div>
  );
}
