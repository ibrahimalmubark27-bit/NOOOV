"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createProduct, updateProduct } from "@/lib/actions/admin";
import type { ProductInput } from "@/lib/admin-types";
import { slugify } from "@/lib/format";
import { ImageField } from "./image-field";

type CategoryOption = { id: number; name: string };

export type ProductFormValues = ProductInput & { id?: number };

function toState(product?: ProductFormValues): ProductInput {
  return {
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    categoryId: product?.categoryId ?? null,
    price: product?.price ?? 0,
    compareAtPrice: product?.compareAtPrice ?? null,
    description: product?.description ?? "",
    details: product?.details ?? "",
    imageUrl: product?.imageUrl ?? "",
    badge: product?.badge ?? "",
    stock: product?.stock ?? 0,
    featured: product?.featured ?? false,
    isActive: product?.isActive ?? true,
  };
}

const inputClass = "admin-field";

export function ProductForm({
  categories,
  product,
}: {
  categories: CategoryOption[];
  product?: ProductFormValues;
}) {
  const router = useRouter();
  const [form, setForm] = useState<ProductInput>(toState(product));
  const [slugTouched, setSlugTouched] = useState(Boolean(product?.slug));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof ProductInput>(key: K, value: ProductInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    const payload = { ...form, slug: form.slug || slugify(form.name) };
    const result = product?.id
      ? await updateProduct(product.id, payload)
      : await createProduct(payload);
    if (!result.ok) {
      setError(result.error ?? "تعذر حفظ المنتج.");
      setPending(false);
      return;
    }
    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
      <div className="space-y-5 rounded border border-[#e2d8ca] bg-white p-5 lg:p-6">
        <div>
          <label className="label" htmlFor="name">اسم المنتج *</label>
          <input
            id="name"
            required
            value={form.name}
            onChange={(event) => {
              const name = event.target.value;
              setForm((current) => ({
                ...current,
                name,
                slug: slugTouched ? current.slug : slugify(name),
              }));
            }}
            placeholder="The Everyday Hoodie"
            dir="ltr"
            className={inputClass}
          />
        </div>

        <div>
          <label className="label" htmlFor="slug">الرابط (slug)</label>
          <input
            id="slug"
            value={form.slug}
            onChange={(event) => {
              setSlugTouched(true);
              set("slug", event.target.value);
            }}
            placeholder="the-everyday-hoodie"
            dir="ltr"
            className={inputClass}
          />
          <p className="mt-1 text-[10px] text-muted">
            يظهر في رابط المنتج: /product/{form.slug || slugify(form.name) || "..."}
          </p>
        </div>

        <div>
          <label className="label" htmlFor="description">الوصف</label>
          <textarea
            id="description"
            rows={4}
            value={form.description}
            onChange={(event) => set("description", event.target.value)}
            placeholder="وصف قصير وأنيق للمنتج…"
            dir="rtl"
            className={`${inputClass} resize-none`}
          />
        </div>

        <div>
          <label className="label" htmlFor="details">التفاصيل والعناية</label>
          <textarea
            id="details"
            rows={5}
            value={form.details}
            onChange={(event) => set("details", event.target.value)}
            placeholder={"100% قطن عضوي\nقصة واسعة\nصناعة برتغالية"}
            dir="ltr"
            className={`${inputClass} resize-none`}
          />
          <p className="mt-1 text-[10px] text-muted">كل سطر يظهر كبند مستقل في صفحة المنتج.</p>
        </div>

        <div>
          <ImageField value={form.imageUrl} onChange={(value) => set("imageUrl", value)} />
        </div>
      </div>

      <div className="space-y-5">
        <div className="space-y-5 rounded border border-[#e2d8ca] bg-white p-5">
          <div>
            <label className="label" htmlFor="category">التصنيف</label>
            <select
              id="category"
              value={form.categoryId ?? ""}
              onChange={(event) => set("categoryId", event.target.value ? Number(event.target.value) : null)}
              className={inputClass}
            >
              <option value="">بدون تصنيف</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="price">السعر (ر.ق) *</label>
              <input
                id="price"
                type="number"
                min={0}
                step={1}
                required
                value={form.price}
                onChange={(event) => set("price", Number(event.target.value))}
                dir="ltr"
                className={inputClass}
              />
            </div>
            <div>
              <label className="label" htmlFor="compareAt">سعر قبل الخصم</label>
              <input
                id="compareAt"
                type="number"
                min={0}
                step={1}
                value={form.compareAtPrice ?? ""}
                onChange={(event) =>
                  set("compareAtPrice", event.target.value ? Number(event.target.value) : null)
                }
                placeholder="اختياري"
                dir="ltr"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="stock">المخزون</label>
              <input
                id="stock"
                type="number"
                min={0}
                step={1}
                value={form.stock}
                onChange={(event) => set("stock", Number(event.target.value))}
                dir="ltr"
                className={inputClass}
              />
            </div>
            <div>
              <label className="label" htmlFor="badge">شارة</label>
              <input
                id="badge"
                value={form.badge}
                onChange={(event) => set("badge", event.target.value)}
                placeholder="Limited / New"
                dir="ltr"
                className={inputClass}
              />
            </div>
          </div>

          <div className="space-y-2 border-t border-[#eee6da] pt-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(event) => set("featured", event.target.checked)}
                className="h-4 w-4 accent-[#3d1a20]"
              />
              إبراز في الصفحة الرئيسية
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) => set("isActive", event.target.checked)}
                className="h-4 w-4 accent-[#3d1a20]"
              />
              نشر المنتج في المتجر
            </label>
          </div>
        </div>

        {error && (
          <p className="rounded border border-[#e0b3a8] bg-[#f9e7e2] px-4 py-3 text-sm text-[#8a3b2c]">
            {error}
          </p>
        )}

        <div className="space-y-2 rounded border border-[#e2d8ca] bg-white p-5">
          <button type="submit" disabled={pending} className="btn btn-wine w-full">
            {pending ? "جارٍ الحفظ…" : product?.id ? "حفظ التعديلات" : "إضافة المنتج"}
          </button>
          <Link
            href="/admin/products"
            className="block w-full border border-[#ded4c6] px-4 py-3 text-center text-xs tracking-wide text-ink/70 transition hover:border-wine"
          >
            إلغاء والعودة
          </Link>
          {product?.slug && (
            <Link
              href={`/product/${product.slug}`}
              target="_blank"
              className="block text-center text-[11px] text-wine underline underline-offset-4"
            >
              معاينة في المتجر ↗
            </Link>
          )}
        </div>
      </div>
    </form>
  );
}
