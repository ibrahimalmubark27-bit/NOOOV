import Link from "next/link";
import { ProductForm } from "@/components/admin/product-form";
import { listCategories } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const categories = await listCategories();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/products" className="text-[11px] text-muted hover:text-wine">
          ← المنتجات
        </Link>
        <h1 className="mt-2 font-serif text-3xl text-ink">إضافة منتج</h1>
        <p className="mt-1 text-sm text-ink/55">
          املأ التفاصيل ثم اضغط «إضافة المنتج» — سيظهر مباشرة في المتجر إذا كان منشورًا.
        </p>
      </div>

      <ProductForm categories={categories.map((category) => ({ id: category.id, name: category.name }))} />
    </div>
  );
}
