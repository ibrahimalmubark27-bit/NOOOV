import { and, asc, desc, eq, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import { db, isDatabaseConfigured } from "@/db";
import { categories, orderItems, orders, products, subscribers } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import * as demo from "@/lib/demo-store";
import type {
  AdminStats,
  CategoryWithCount,
  OrderItemRecord,
  OrderRecord,
  ProductListItem,
  SubscriberRecord,
} from "@/lib/types";

export type {
  AdminStats,
  CategoryWithCount,
  OrderItemRecord,
  OrderRecord,
  ProductListItem,
  SubscriberRecord,
};

let fallbackLogged = false;

/**
 * Run a database query when a database is configured, otherwise — or if the
 * database is unreachable — read from the in-memory demo catalogue. Page
 * rendering therefore never throws, which keeps `next build` and preview
 * deployments working with no environment variables at all.
 */
async function read<T>(query: () => Promise<T>, fallback: () => T): Promise<T> {
  if (!isDatabaseConfigured) return fallback();
  try {
    await ensureSeeded();
    return await query();
  } catch (error) {
    if (!fallbackLogged) {
      fallbackLogged = true;
      console.warn("[NOV] Database unavailable, serving the built-in catalogue.", error);
    }
    return fallback();
  }
}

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

export async function listCategories(): Promise<CategoryWithCount[]> {
  return read(
    async () => {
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
      return rows.map((row) => ({ ...row, productCount: countMap.get(row.id) ?? 0 }));
    },
    () => demo.listCategories(),
  );
}

type ProductQuery = {
  categorySlug?: string;
  search?: string;
  sort?: string;
  featuredOnly?: boolean;
  includeInactive?: boolean;
  limit?: number;
};

export async function listProducts(options: ProductQuery = {}): Promise<ProductListItem[]> {
  return read(
    async () => {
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

      const order =
        options.sort === "price-asc"
          ? asc(products.price)
          : options.sort === "price-desc"
            ? desc(products.price)
            : options.sort === "name"
              ? asc(products.name)
              : desc(products.createdAt);

      const base = db
        .select(productFields)
        .from(products)
        .leftJoin(categories, eq(products.categoryId, categories.id))
        .where(filters.length > 0 ? and(...filters) : undefined)
        .orderBy(order, asc(products.id));

      return options.limit ? await base.limit(options.limit) : await base;
    },
    () => demo.listProducts(options),
  );
}

export async function getProductBySlug(
  slug: string,
  includeInactive = false,
): Promise<ProductListItem | null> {
  return read(
    async () => {
      const filters: SQL[] = [eq(products.slug, slug)];
      if (!includeInactive) filters.push(eq(products.isActive, true));
      const [row] = await db
        .select(productFields)
        .from(products)
        .leftJoin(categories, eq(products.categoryId, categories.id))
        .where(and(...filters))
        .limit(1);
      return row ?? null;
    },
    () => demo.getProductBySlug(slug, includeInactive),
  );
}

export async function getProductById(id: number) {
  return read(
    async () => {
      const [row] = await db.select().from(products).where(eq(products.id, id)).limit(1);
      return row ?? null;
    },
    () => demo.getProductById(id),
  );
}

export async function getRelatedProducts(
  product: ProductListItem,
  limit = 4,
): Promise<ProductListItem[]> {
  return read(
    async () => {
      const filters: SQL[] = [
        eq(products.isActive, true),
        sql`${products.id} <> ${product.id}`,
      ];
      if (product.categoryId) filters.push(eq(products.categoryId, product.categoryId));
      const rows = await db
        .select(productFields)
        .from(products)
        .leftJoin(categories, eq(products.categoryId, categories.id))
        .where(and(...filters))
        .limit(limit);
      if (rows.length >= limit) return rows;

      return db
        .select(productFields)
        .from(products)
        .leftJoin(categories, eq(products.categoryId, categories.id))
        .where(and(eq(products.isActive, true), sql`${products.id} <> ${product.id}`))
        .limit(limit);
    },
    () => demo.getRelatedProducts(product, limit),
  );
}

export async function listAdminProducts(search?: string): Promise<ProductListItem[]> {
  return read(
    async () => {
      const base = db
        .select(productFields)
        .from(products)
        .leftJoin(categories, eq(products.categoryId, categories.id))
        .orderBy(desc(products.createdAt), desc(products.id));
      if (search && search.trim()) {
        return base.where(ilike(products.name, `%${search.trim()}%`));
      }
      return base;
    },
    () => demo.listAdminProducts(search),
  );
}

export async function listOrders(limit?: number): Promise<OrderRecord[]> {
  return read(
    async () => {
      const base = db.select().from(orders).orderBy(desc(orders.createdAt), desc(orders.id));
      return limit ? base.limit(limit) : base;
    },
    () => demo.listOrders(limit),
  );
}

export async function getOrderByReference(reference: string) {
  return read(
    async () => {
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
    },
    () => demo.getOrderByReference(reference),
  );
}

export async function listOrderItemsFor(orderIds: number[]): Promise<OrderItemRecord[]> {
  if (orderIds.length === 0) return [];
  return read(
    () => db.select().from(orderItems).where(inArray(orderItems.orderId, orderIds)),
    () => demo.listOrderItemsFor(orderIds),
  );
}

export async function listSubscribers(): Promise<SubscriberRecord[]> {
  return read(
    () => db.select().from(subscribers).orderBy(desc(subscribers.createdAt)),
    () => demo.listSubscribers(),
  );
}

export async function getAdminStats(): Promise<AdminStats> {
  return read(
    async () => {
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
    },
    () => demo.getAdminStats(),
  );
}

export async function listLowStock(limit = 4) {
  return read(
    () =>
      db
        .select({
          id: products.id,
          name: products.name,
          stock: products.stock,
          imageUrl: products.imageUrl,
        })
        .from(products)
        .where(sql`${products.stock} <= 15`)
        .orderBy(asc(products.stock))
        .limit(limit),
    () => demo.listLowStock(limit),
  );
}

export { isDatabaseConfigured };
