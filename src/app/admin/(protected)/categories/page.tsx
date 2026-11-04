import { CategoryManager } from "@/components/admin/category-manager";
import { listCategories } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await listCategories();

  return (
    <CategoryManager
      categories={categories.map((category) => ({
        id: category.id,
        slug: category.slug,
        name: category.name,
        description: category.description,
        imageUrl: category.imageUrl,
        sortOrder: category.sortOrder,
        productCount: category.productCount,
      }))}
    />
  );
}
