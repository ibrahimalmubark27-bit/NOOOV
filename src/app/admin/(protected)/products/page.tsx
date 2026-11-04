import Link from "next/link";
import { Photo } from "@/components/photo";
import { ConfirmForm } from "@/components/admin/confirm-form";
import {
  deleteProductAction,
  toggleProductActiveAction,
  toggleProductFeaturedAction,
} from "@/lib/actions/admin";
import { formatPrice } from "@/lib/format";
import { listAdminProducts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const products = await listAdminProducts(q);
  const activeCount = products.filter((product) => product.isActive).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-ink">المنتجات</h1>
          <p className="mt-1 text-sm text-ink/55">
            {products.length} منتجًا · {activeCount} منشور في المتجر
          </p>
        </div>
        <Link href="/admin/products/new" className="btn btn-wine">
          + إضافة منتج
        </Link>
      </div>

      <form action="/admin/products" method="get" className="flex flex-wrap gap-2">
        <input
          type="search"
          name="q"
          defaultValue={q ?? ""}
          placeholder="ابحث باسم المنتج…"
          className="admin-field max-w-xs"
        />
        <button type="submit" className="border border-[#d8cbbc] bg-white px-4 py-2 text-xs text-ink/70 transition hover:border-wine">
          بحث
        </button>
        {q && (
          <Link href="/admin/products" className="px-2 py-2 text-xs text-wine underline underline-offset-4">
            إزالة الفلتر
          </Link>
        )}
      </form>

      <div className="overflow-hidden rounded border border-[#e2d8ca] bg-white">
        {products.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="font-serif text-2xl text-ink">لا توجد منتجات بعد</p>
            <p className="mt-2 text-sm text-ink/55">
              أضف أول منتج ليظهر فورًا في الصفحة الرئيسية والمتجر.
            </p>
            <Link href="/admin/products/new" className="btn btn-wine mt-6">
              إضافة منتج
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-right text-sm">
              <thead className="bg-[#faf6ef]">
                <tr className="text-[10px] tracking-[0.14em] text-muted uppercase">
                  <th className="px-4 py-3 font-normal">المنتج</th>
                  <th className="px-3 py-3 font-normal">التصنيف</th>
                  <th className="px-3 py-3 font-normal">السعر</th>
                  <th className="px-3 py-3 font-normal">المخزون</th>
                  <th className="px-3 py-3 font-normal">الحالة</th>
                  <th className="px-3 py-3 font-normal">مميز</th>
                  <th className="px-4 py-3 font-normal">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1ebe1]">
                {products.map((product) => (
                  <tr key={product.id} className="align-middle hover:bg-[#faf6ef]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-14 w-11 shrink-0 overflow-hidden bg-linen">
                          <Photo src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/admin/products/${product.id}`}
                            className="block truncate text-xs text-ink hover:text-wine"
                          >
                            {product.name}
                          </Link>
                          <span className="text-[10px] text-muted" dir="ltr">/{product.slug}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-xs text-ink/65">
                      {product.categoryName ?? "—"}
                    </td>
                    <td className="px-3 py-3 text-xs" dir="ltr">
                      {formatPrice(product.price)}
                      {product.compareAtPrice && (
                        <span className="block text-[10px] text-muted line-through" dir="ltr">
                          {formatPrice(product.compareAtPrice)}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`rounded px-2 py-1 text-[10px] ${
                          product.stock === 0
                            ? "bg-[#f5ded9] text-[#8a3b2c]"
                            : product.stock <= 15
                              ? "bg-[#f6e7cf] text-[#7a5320]"
                              : "bg-[#eef1e9] text-[#4d5b3f]"
                        }`}
                      >
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`rounded px-2 py-1 text-[10px] ${
                          product.isActive
                            ? "bg-[#e3ecdd] text-[#3f5c33]"
                            : "bg-[#eceae5] text-[#6d6660]"
                        }`}
                      >
                        {product.isActive ? "منشور" : "مخفي"}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <form action={toggleProductFeaturedAction.bind(null, product.id)}>
                        <button
                          type="submit"
                          aria-label="تبديل الإبراز"
                          title="إبراز في الصفحة الرئيسية"
                          className={`text-base leading-none transition ${
                            product.featured ? "text-[#7a5320]" : "text-[#cfc6b8] hover:text-[#7a5320]"
                          }`}
                        >
                          {product.featured ? "★" : "☆"}
                        </button>
                      </form>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5 text-[11px]">
                        <Link
                          href={`/admin/products/${product.id}`}
                          className="text-wine underline underline-offset-4"
                        >
                          تعديل
                        </Link>
                        <Link
                          href={`/product/${product.slug}`}
                          target="_blank"
                          className="text-ink/55 hover:text-ink"
                        >
                          عرض
                        </Link>
                        <form action={toggleProductActiveAction.bind(null, product.id)}>
                          <button type="submit" className="text-ink/55 hover:text-ink">
                            {product.isActive ? "إخفاء" : "نشر"}
                          </button>
                        </form>
                        <ConfirmForm
                          action={deleteProductAction.bind(null, product.id)}
                          message={`حذف "${product.name}" نهائيًا؟ لا يمكن الرجوع عن هذه الخطوة.`}
                        >
                          <button type="submit" className="text-[#8a3b2c] hover:underline">
                            حذف
                          </button>
                        </ConfirmForm>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
