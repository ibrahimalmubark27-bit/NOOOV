"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  createCategory,
  deleteCategoryAction,
  updateCategory,
} from "@/lib/actions/admin";
import type { CategoryInput } from "@/lib/admin-types";
import { slugify } from "@/lib/format";
import { ConfirmForm } from "./confirm-form";
import { ImageField } from "./image-field";

export type CategoryRow = {
  id: number;
  slug: string;
  name: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
  productCount: number;
};

const empty: CategoryInput = {
  name: "",
  slug: "",
  description: "",
  imageUrl: "",
  sortOrder: 99,
};

export function CategoryManager({ categories }: { categories: CategoryRow[] }) {
  const router = useRouter();
  const [draft, setDraft] = useState<CategoryInput>(empty);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<CategoryInput>(empty);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(categories.length === 0);

  function setDraftValue<K extends keyof CategoryInput>(key: K, value: CategoryInput[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function setEditValue<K extends keyof CategoryInput>(key: K, value: CategoryInput[K]) {
    setEditDraft((current) => ({ ...current, [key]: value }));
  }

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    const result = await createCategory({ ...draft, slug: draft.slug || slugify(draft.name) });
    setPending(false);
    if (!result.ok) {
      setError(result.error ?? "تعذر إنشاء التصنيف.");
      return;
    }
    setDraft(empty);
    setShowForm(false);
    router.refresh();
  }

  async function saveEdit(id: number) {
    setError(null);
    setPending(true);
    const result = await updateCategory(id, {
      ...editDraft,
      slug: editDraft.slug || slugify(editDraft.name),
    });
    setPending(false);
    if (!result.ok) {
      setError(result.error ?? "تعذر تحديث التصنيف.");
      return;
    }
    setEditingId(null);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl text-ink lg:text-3xl">التصنيفات</h1>
          <p className="mt-1 text-sm text-ink/55">
            {categories.length} تصنيفًا — تظهر في المتجر وفي شريط الصفحة الرئيسية.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((value) => !value)}
          className="btn btn-wine"
        >
          {showForm ? "إغلاق النموذج" : "تصنيف جديد"}
        </button>
      </div>

      {error && (
        <p className="rounded border border-[#e0b3a8] bg-[#f9e7e2] px-4 py-3 text-sm text-[#8a3b2c]">
          {error}
        </p>
      )}

      {showForm && (
        <form onSubmit={create} className="grid gap-5 rounded border border-[#e2d8ca] bg-white p-5 lg:grid-cols-2 lg:p-6">
          <div className="space-y-4">
            <div>
              <label className="label" htmlFor="cat-name">اسم التصنيف *</label>
              <input
                id="cat-name"
                required
                value={draft.name}
                onChange={(event) => {
                  const name = event.target.value;
                  setDraft((current) => ({
                    ...current,
                    name,
                    slug: current.slug ? current.slug : slugify(name),
                  }));
                }}
                placeholder="Hoodies"
                dir="ltr"
                className="admin-field"
              />
            </div>
            <div>
              <label className="label" htmlFor="cat-slug">الرابط</label>
              <input
                id="cat-slug"
                value={draft.slug}
                onChange={(event) => setDraftValue("slug", event.target.value)}
                placeholder="hoodies"
                dir="ltr"
                className="admin-field"
              />
            </div>
            <div>
              <label className="label" htmlFor="cat-desc">وصف قصير</label>
              <textarea
                id="cat-desc"
                rows={3}
                value={draft.description}
                onChange={(event) => setDraftValue("description", event.target.value)}
                className="admin-field resize-none"
              />
            </div>
            <div>
              <label className="label" htmlFor="cat-order">الترتيب</label>
              <input
                id="cat-order"
                type="number"
                value={draft.sortOrder}
                onChange={(event) => setDraftValue("sortOrder", Number(event.target.value))}
                dir="ltr"
                className="admin-field"
              />
            </div>
          </div>
          <div className="space-y-4">
            <ImageField
              label="صورة التصنيف"
              value={draft.imageUrl}
              onChange={(value) => setDraftValue("imageUrl", value)}
            />
            <button type="submit" disabled={pending} className="btn btn-wine w-full">
              {pending ? "جارٍ الإنشاء…" : "إنشاء التصنيف"}
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {categories.map((category) => (
          <div key={category.id} className="rounded border border-[#e2d8ca] bg-white p-4">
            {editingId === category.id ? (
              <div className="space-y-3">
                <div>
                  <label className="label">الاسم</label>
                  <input
                    value={editDraft.name}
                    onChange={(event) => setEditValue("name", event.target.value)}
                    dir="ltr"
                    className="admin-field"
                  />
                </div>
                <div>
                  <label className="label">الوصف</label>
                  <textarea
                    rows={2}
                    value={editDraft.description}
                    onChange={(event) => setEditValue("description", event.target.value)}
                    className="admin-field resize-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">الرابط</label>
                    <input
                      value={editDraft.slug}
                      onChange={(event) => setEditValue("slug", event.target.value)}
                      dir="ltr"
                      className="admin-field"
                    />
                  </div>
                  <div>
                    <label className="label">الترتيب</label>
                    <input
                      type="number"
                      value={editDraft.sortOrder}
                      onChange={(event) => setEditValue("sortOrder", Number(event.target.value))}
                      dir="ltr"
                      className="admin-field"
                    />
                  </div>
                </div>
                <ImageField
                  label="الصورة"
                  value={editDraft.imageUrl}
                  onChange={(value) => setEditValue("imageUrl", value)}
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => void saveEdit(category.id)}
                    disabled={pending}
                    className="btn btn-wine flex-1"
                  >
                    حفظ
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="flex-1 border border-[#ded4c6] px-4 py-3 text-xs text-ink/70"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3">
                <div className="h-20 w-20 shrink-0 overflow-hidden bg-linen">
                  {category.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={category.imageUrl}
                      alt={category.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[9px] tracking-[0.2em] text-muted">
                      NOV
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-serif text-lg text-ink">{category.name}</p>
                      <p className="text-[10px] tracking-[0.12em] text-muted" dir="ltr">
                        /{category.slug}
                      </p>
                    </div>
                    <span className="shrink-0 rounded bg-[#f3ede2] px-2 py-1 text-[10px] text-ink/60">
                      {category.productCount} منتج
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-ink/55">
                    {category.description || "بدون وصف"}
                  </p>
                  <div className="mt-2 flex items-center gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(category.id);
                        setEditDraft({
                          name: category.name,
                          slug: category.slug,
                          description: category.description,
                          imageUrl: category.imageUrl,
                          sortOrder: category.sortOrder,
                        });
                      }}
                      className="text-wine underline underline-offset-4"
                    >
                      تعديل
                    </button>
                    <ConfirmForm
                      action={deleteCategoryAction.bind(null, category.id)}
                      message={`حذف تصنيف "${category.name}"؟ ستبقى المنتجات بدون تصنيف.`}
                    >
                      <button type="submit" className="text-[#8a3b2c] hover:underline">
                        حذف
                      </button>
                    </ConfirmForm>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
