"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { categories, orders, products, subscribers } from "@/db/schema";
import { isAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { isOrderStatus, type AdminResult, type CategoryInput, type ProductInput } from "@/lib/admin-types";

const SESSION_ERROR = "انتهت الجلسة. يرجى تسجيل الدخول من جديد.";

async function guard(): Promise<AdminResult | null> {
  if (!(await isAdmin())) return { ok: false, error: SESSION_ERROR };
  return null;
}

function refreshStore() {
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/collections");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  revalidatePath("/admin/categories");
}

async function uniqueProductSlug(base: string, excludeId?: number) {
  const root = slugify(base) || "piece";
  let candidate = root;
  let counter = 2;
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const [existing] = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.slug, candidate))
      .limit(1);
    if (!existing || existing.id === excludeId) return candidate;
    candidate = `${root}-${counter}`;
    counter += 1;
  }
  return `${root}-${Date.now()}`;
}

async function uniqueCategorySlug(base: string, excludeId?: number) {
  const root = slugify(base) || "collection";
  let candidate = root;
  let counter = 2;
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const [existing] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.slug, candidate))
      .limit(1);
    if (!existing || existing.id === excludeId) return candidate;
    candidate = `${root}-${counter}`;
    counter += 1;
  }
  return `${root}-${Date.now()}`;
}

function normalizeProduct(input: ProductInput): { error: string } | { value: {
  name: string;
  categoryId: number | null;
  price: number;
  compareAtPrice: number | null;
  description: string;
  details: string;
  imageUrl: string;
  badge: string | null;
  stock: number;
  featured: boolean;
  isActive: boolean;
} } {
  const name = input.name?.trim() ?? "";
  if (name.length < 2) return { error: "اسم المنتج مطلوب (حرفان على الأقل)." };

  const price = Number(input.price);
  if (!Number.isFinite(price) || price < 0) return { error: "السعر غير صحيح." };

  const stock = Number(input.stock);
  if (!Number.isFinite(stock) || stock < 0) return { error: "المخزون غير صحيح." };

  const compareAt = input.compareAtPrice === null || input.compareAtPrice === undefined
    ? null
    : Number(input.compareAtPrice);

  const categoryId = input.categoryId === null || input.categoryId === undefined
    ? null
    : Number(input.categoryId);

  return {
    value: {
      name,
      categoryId: categoryId && Number.isInteger(categoryId) ? categoryId : null,
      price: Math.round(price),
      compareAtPrice: compareAt !== null && Number.isFinite(compareAt) && compareAt > 0
        ? Math.round(compareAt)
        : null,
      description: input.description?.trim() ?? "",
      details: input.details?.trim() ?? "",
      imageUrl: input.imageUrl?.trim() ?? "",
      badge: input.badge?.trim() ? input.badge.trim() : null,
      stock: Math.round(stock),
      featured: Boolean(input.featured),
      isActive: Boolean(input.isActive),
    },
  };
}

export async function createProduct(input: ProductInput): Promise<AdminResult> {
  const denied = await guard();
  if (denied) return denied;

  const parsed = normalizeProduct(input);
  if ("error" in parsed) return { ok: false, error: parsed.error };

  try {
    const slug = await uniqueProductSlug(input.slug || input.name);
    const [row] = await db
      .insert(products)
      .values({ ...parsed.value, slug })
      .returning({ id: products.id });
    refreshStore();
    revalidatePath(`/product/${slug}`);
    return { ok: true, id: row.id };
  } catch {
    return { ok: false, error: "تعذر حفظ المنتج. حاول مرة أخرى." };
  }
}

export async function updateProduct(id: number, input: ProductInput): Promise<AdminResult> {
  const denied = await guard();
  if (denied) return denied;

  const parsed = normalizeProduct(input);
  if ("error" in parsed) return { ok: false, error: parsed.error };

  try {
    const slug = await uniqueProductSlug(input.slug || input.name, id);
    await db
      .update(products)
      .set({ ...parsed.value, slug, updatedAt: new Date() })
      .where(eq(products.id, id));
    refreshStore();
    revalidatePath(`/product/${slug}`);
    return { ok: true, id };
  } catch {
    return { ok: false, error: "تعذر تحديث المنتج. حاول مرة أخرى." };
  }
}

export async function deleteProductAction(id: number): Promise<void> {
  if (!(await isAdmin())) return;
  await db.delete(products).where(eq(products.id, id));
  refreshStore();
}

export async function toggleProductActiveAction(id: number): Promise<void> {
  if (!(await isAdmin())) return;
  const [row] = await db
    .select({ isActive: products.isActive })
    .from(products)
    .where(eq(products.id, id))
    .limit(1);
  if (!row) return;
  await db
    .update(products)
    .set({ isActive: !row.isActive, updatedAt: new Date() })
    .where(eq(products.id, id));
  refreshStore();
}

export async function toggleProductFeaturedAction(id: number): Promise<void> {
  if (!(await isAdmin())) return;
  const [row] = await db
    .select({ featured: products.featured })
    .from(products)
    .where(eq(products.id, id))
    .limit(1);
  if (!row) return;
  await db
    .update(products)
    .set({ featured: !row.featured, updatedAt: new Date() })
    .where(eq(products.id, id));
  refreshStore();
}

export async function createCategory(input: CategoryInput): Promise<AdminResult> {
  const denied = await guard();
  if (denied) return denied;

  const name = input.name?.trim() ?? "";
  if (name.length < 2) return { ok: false, error: "اسم التصنيف مطلوب." };

  try {
    const slug = await uniqueCategorySlug(input.slug || input.name);
    const [row] = await db
      .insert(categories)
      .values({
        name,
        slug,
        description: input.description?.trim() ?? "",
        imageUrl: input.imageUrl?.trim() ?? "",
        sortOrder: Number.isFinite(Number(input.sortOrder)) ? Math.round(Number(input.sortOrder)) : 99,
      })
      .returning({ id: categories.id });
    refreshStore();
    return { ok: true, id: row.id };
  } catch {
    return { ok: false, error: "تعذر إنشاء التصنيف." };
  }
}

export async function updateCategory(id: number, input: CategoryInput): Promise<AdminResult> {
  const denied = await guard();
  if (denied) return denied;

  const name = input.name?.trim() ?? "";
  if (name.length < 2) return { ok: false, error: "اسم التصنيف مطلوب." };

  try {
    const slug = await uniqueCategorySlug(input.slug || input.name, id);
    await db
      .update(categories)
      .set({
        name,
        slug,
        description: input.description?.trim() ?? "",
        imageUrl: input.imageUrl?.trim() ?? "",
        sortOrder: Number.isFinite(Number(input.sortOrder)) ? Math.round(Number(input.sortOrder)) : 99,
      })
      .where(eq(categories.id, id));
    refreshStore();
    return { ok: true, id };
  } catch {
    return { ok: false, error: "تعذر تحديث التصنيف." };
  }
}

export async function deleteCategoryAction(id: number): Promise<void> {
  if (!(await isAdmin())) return;
  await db.delete(categories).where(eq(categories.id, id));
  refreshStore();
}

export async function updateOrderStatus(id: number, status: string): Promise<AdminResult> {
  const denied = await guard();
  if (denied) return denied;
  if (!isOrderStatus(status)) return { ok: false, error: "حالة الطلب غير صحيحة." };

  try {
    await db.update(orders).set({ status }).where(eq(orders.id, id));
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    return { ok: true, id };
  } catch {
    return { ok: false, error: "تعذر تحديث حالة الطلب." };
  }
}

export async function deleteSubscriberAction(id: number): Promise<void> {
  if (!(await isAdmin())) return;
  await db.delete(subscribers).where(eq(subscribers.id, id));
  revalidatePath("/admin/subscribers");
}
