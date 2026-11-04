import { and, asc, desc, eq, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import {
  categories,
  orderItems,
  orders,
  products,
  subscribers,
} from "@/db/schema";
import { ensureSeeded } from "@/db/seed";

export type ProductListItem = {
  id: number;
  slug: string;
  name: string;
  price: number;
  compareAtPrice: number | null;
  description: string;
  details: string;
  imageUrl: string;
  badge: string | null;
  stock: number;
  featured: boolean;
  isActive: boolean;
  categoryId: number | null;
  categoryName: string | null;
  categorySlug: string | null;
  createdAt: Date;
};

const productFields = {
  id: products.id,
  slug: products.slug,
  name: products.name,
  price: products.price,
  compareAtPrice: products.compareAtPrice,
  description: products.description,
  details: products.details,
  imageUrl: products.imageUrl,
  badge: products.badge,
  stock: products.stock,
  featured: products.featured,
  isActive: products.isActive,
  categoryId: products.categoryId,
  categoryName: categories.name,
  categorySlug: categories.slug,
  createdAt: products.createdAt,
};

export type CategoryWithCount = {
  id: number;
  slug: string;
  name: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
  productCount: number;
};

export async function listCategories(): Promise<CategoryWithCount[]> {
  await ensureSeeded();
  const rows = await db
    .select()
    .from(categories)
    .orderBy(asc(categories.sortOrder), asc(categories.id));

  const counts = await db
    .select({
      categoryId: products.categoryId,
      total: sql<number>`count(*)::int`,
    })
    .from(products)
    .where(eq(products.isActive, true))
    .groupBy(products.categoryId);

  const countMap = new Map(counts.map((row) => [row.categoryId, row.total]));

  return rows.map((row) => ({
    ...row,
    productCount: countMap.get(row.id) ?? 0,
  }));
}

type ProductQuery = {
  categorySlug?: string;
  search?: string;
  sort?: string;
  featuredOnly?: boolean;
  includeInactive?: boolean;
  limit?: number;
};

export async function listProducts(options: ProductQuery = {}) {
  await ensureSeeded();
  const filters: SQL[] = [];

  if (!options.includeInactive) filters.push(eq(products.isActive, true));
  if (options.featuredOnly) filters.push(eq(products.featured, true));
  if (options.categorySlug) filters.push(eq(categories.slug, options.categorySlug));
  if (options.search && options.search.trim().length > 0) {
    const term = `%${options.search.trim()}%`;
    const searchFilter = or(
      ilike(products.name, term),
      ilike(products.description, term),
      ilike(categories.name, term),
    );
    if (searchFilter) filters.push(searchFilter);
  }

  const order = options.sort === "price-asc"
    ? asc(products.price)
    : options.sort === "price-desc"
      ? desc(products.price)
      : options.sort === "name"
        ? asc(products.name)
        : desc(products.createdAt);

  const query = db
    .select(productFields)
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(filters.length > 0 ? and(...filters) : undefined)
    .orderBy(order, asc(products.id));

  const rows = options.limit ? await query.limit(options.limit) : await query;
  return rows satisfies ProductListItem[];
}

export async function getProductBySlug(slug: string, includeInactive = false) {
  await ensureSeeded();
  const filters: SQL[] = [eq(products.slug, slug)];
  if (!includeInactive) filters.push(eq(products.isActive, true));
  const [row] = await db
    .select(productFields)
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(and(...filters))
    .limit(1);
  return (row ?? null) satisfies ProductListItem | null;
}

export async function getProductById(id: number) {
  const [row] = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return row ?? null;
}

export async function getRelatedProducts(product: ProductListItem, limit = 4) {
  const filters: SQL[] = [eq(products.isActive, true), sql`${products.id} <> ${product.id}`];
  if (product.categoryId) {
    filters.push(eq(products.categoryId, product.categoryId));
  }
  const rows = await db
    .select(productFields)
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(and(...filters))
    .limit(limit);
  if (rows.length >= limit) return rows satisfies ProductListItem[];

  const fallback = await db
    .select(productFields)
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(and(eq(products.isActive, true), sql`${products.id} <> ${product.id}`))
    .limit(limit);
  return fallback satisfies ProductListItem[];
}

export async function listAdminProducts(search?: string) {
  await ensureSeeded();
  const query = db
    .select(productFields)
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .orderBy(desc(products.createdAt), desc(products.id));

  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    return (await query.where(ilike(products.name, term))) satisfies ProductListItem[];
  }
  return (await query) satisfies ProductListItem[];
}

export async function listOrders(limit?: number) {
  await ensureSeeded();
  const query = db.select().from(orders).orderBy(desc(orders.createdAt), desc(orders.id));
  return limit ? await query.limit(limit) : await query;
}

export async function getOrderByReference(reference: string) {
  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.reference, reference))
    .limit(1);
  if (!order) return null;
  const items = await db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, order.id));
  return { order, items };
}

export async function listOrderItemsFor(orderIds: number[]) {
  if (orderIds.length === 0) return [];
  return db.select().from(orderItems).where(inArray(orderItems.orderId, orderIds));
}

export async function listSubscribers() {
  await ensureSeeded();
  return db.select().from(subscribers).orderBy(desc(subscribers.createdAt));
}

export async function getAdminStats() {
  await ensureSeeded();
  const [productStats] = await db
    .select({
      total: sql<number>`count(*)::int`,
      active: sql<number>`count(*) filter (where ${products.isActive})::int`,
      stock: sql<number>`coalesce(sum(${products.stock}), 0)::int`,
      value: sql<number>`coalesce(sum(${products.stock} * ${products.price}), 0)::int`,
    })
    .from(products);

  const [orderStats] = await db
    .select({
      total: sql<number>`count(*)::int`,
      pending: sql<number>`count(*) filter (where ${orders.status} = 'new')::int`,
      revenue: sql<number>`coalesce(sum(${orders.total}), 0)::int`,
    })
    .from(orders);

  const [subscriberStats] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(subscribers);

  const [categoryStats] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(categories);

  return {
    products: productStats?.total ?? 0,
    activeProducts: productStats?.active ?? 0,
    stock: productStats?.stock ?? 0,
    inventoryValue: productStats?.value ?? 0,
    orders: orderStats?.total ?? 0,
    pendingOrders: orderStats?.pending ?? 0,
    revenue: orderStats?.revenue ?? 0,
    subscribers: subscriberStats?.total ?? 0,
    categories: categoryStats?.total ?? 0,
  };
}

export async function listLowStock(limit = 4) {
  await ensureSeeded();
  return db
    .select({
      id: products.id,
      name: products.name,
      stock: products.stock,
      imageUrl: products.imageUrl,
    })
    .from(products)
    .where(sql`${products.stock} <= 15`)
    .orderBy(asc(products.stock))
    .limit(limit);
}
