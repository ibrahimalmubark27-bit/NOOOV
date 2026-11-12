import type { ProductInput } from "@/lib/admin-types";
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD, slugify } from "@/lib/format";
import type {
  AdminStats,
  CategoryWithCount,
  OrderItemRecord,
  OrderRecord,
  ProductListItem,
  SubscriberRecord,
} from "@/lib/types";

/**
 * In-memory catalogue used when no database is configured (or when the
 * database is unreachable). It keeps `next build`, previews and fresh Vercel
 * deployments fully usable with **zero environment variables**. Writes are kept
 * for the lifetime of the server process only.
 */

type CategoryRow = {
  id: number;
  slug: string;
  name: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
};

type ProductRow = {
  id: number;
  slug: string;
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
  createdAt: Date;
};

type State = {
  categories: CategoryRow[];
  products: ProductRow[];
  orders: OrderRecord[];
  orderItems: OrderItemRecord[];
  subscribers: SubscriberRecord[];
  sequence: number;
};

const now = Date.now();
const day = 24 * 60 * 60 * 1000;

const categories: CategoryRow[] = [
  {
    id: 1,
    slug: "hoodies",
    name: "Hoodies",
    description: "Heavyweight cotton, made for slow mornings.",
    imageUrl: "/images/cat-hoodies-close.jpg",
    sortOrder: 1,
  },
  {
    id: 2,
    slug: "sleepwear",
    name: "Sleepwear",
    description: "Breathable cotton sets for softer nights.",
    imageUrl: "/images/cat-sleepwear.jpg",
    sortOrder: 2,
  },
  {
    id: 3,
    slug: "caps",
    name: "Caps",
    description: "A quiet signature, finished by hand.",
    imageUrl: "/images/cat-caps.jpg",
    sortOrder: 3,
  },
  {
    id: 4,
    slug: "bags",
    name: "Bags",
    description: "Everyday carriers in canvas and leather.",
    imageUrl: "/images/cat-bags.jpg",
    sortOrder: 4,
  },
  {
    id: 5,
    slug: "accessories",
    name: "Accessories",
    description: "The small things that finish the story.",
    imageUrl: "/images/cat-accessories.jpg",
    sortOrder: 5,
  },
  {
    id: 6,
    slug: "essentials",
    name: "Essentials",
    description: "Layers and linens for elevated comfort.",
    imageUrl: "/images/banner-knit.jpg",
    sortOrder: 6,
  },
];

const products: ProductRow[] = [
  {
    id: 1,
    slug: "the-everyday-hoodie",
    name: "The Everyday Hoodie",
    categoryId: 1,
    price: 320,
    compareAtPrice: null,
    description:
      "Our signature hoodie, cut relaxed and brushed on the inside. A piece that softens with every wear — made to be part of your everyday.",
    details:
      "100% organic heavyweight cotton, 480gsm\nRelaxed unisex fit with dropped shoulder\nTonal woven label and flat drawcords\nGarment-washed in small batches\nMade in Portugal",
    imageUrl: "/images/product-hoodie.jpg",
    badge: null,
    stock: 24,
    featured: true,
    isActive: true,
    createdAt: new Date(now - day * 8),
  },
  {
    id: 2,
    slug: "classic-pajama-set",
    name: "Classic Pajama Set",
    categoryId: 2,
    price: 290,
    compareAtPrice: null,
    description:
      "A softly tailored shirt and short set in woven cotton poplin. Light, breathable and quietly elegant for slower days at home.",
    details:
      "100% cotton poplin with a fine stripe\nRelaxed shirt with shell buttons\nElasticated short with drawcord\nOEKO-TEX certified fabric\nMachine wash cold",
    imageUrl: "/images/product-pajama.jpg",
    badge: null,
    stock: 18,
    featured: true,
    isActive: true,
    createdAt: new Date(now - day * 7),
  },
  {
    id: 3,
    slug: "signature-cap",
    name: "Signature Cap",
    categoryId: 3,
    price: 150,
    compareAtPrice: null,
    description:
      "A six-panel cap in deep oxblood wool with a curved brim. Finished with a brass adjuster and our quiet signature.",
    details:
      "100% brushed wool outer\nUnstructured six-panel crown\nBrass strap adjuster\nOne size, 56–60cm\nSpot clean only",
    imageUrl: "/images/cat-caps.jpg",
    badge: null,
    stock: 36,
    featured: true,
    isActive: true,
    createdAt: new Date(now - day * 6),
  },
  {
    id: 4,
    slug: "daily-tote-bag",
    name: "Daily Tote Bag",
    categoryId: 4,
    price: 220,
    compareAtPrice: null,
    description:
      "Cut from heavy cotton canvas with vegetable-tanned handles. Roomy enough for the day, simple enough for every day.",
    details:
      "18oz cotton canvas, unlined\nVegetable-tanned leather handles\nInterior slip pocket\n38 × 42 × 12 cm\nMade in Portugal",
    imageUrl: "/images/cat-bags.jpg",
    badge: null,
    stock: 27,
    featured: true,
    isActive: true,
    createdAt: new Date(now - day * 5),
  },
  {
    id: 5,
    slug: "silk-scrunchie",
    name: "Scrunchie",
    categoryId: 5,
    price: 60,
    compareAtPrice: null,
    description:
      "An oversized scrunchie in cream mulberry silk. Gentle on hair, and the easiest way to finish a look.",
    details:
      "100% mulberry silk, 19 momme\nOversized 15cm diameter\nHand-finished seam\nComes in a linen pouch\nCold hand wash",
    imageUrl: "/images/cat-accessories.jpg",
    badge: null,
    stock: 64,
    featured: true,
    isActive: true,
    createdAt: new Date(now - day * 4),
  },
  {
    id: 6,
    slug: "cloud-soft-hoodie",
    name: "Cloud Soft Hoodie",
    categoryId: 1,
    price: 340,
    compareAtPrice: null,
    description:
      "Our lightest hoodie in brushed loopback cotton. An easy layer for mornings that begin slowly.",
    details:
      "Brushed organic loopback cotton, 380gsm\nSlightly cropped, boxy fit\nRibbed cuffs and hem\nTonal woven label\nMade in Portugal",
    imageUrl: "/images/cat-hoodies.jpg",
    badge: null,
    stock: 14,
    featured: false,
    isActive: true,
    createdAt: new Date(now - day * 3),
  },
  {
    id: 7,
    slug: "heirloom-knit-set",
    name: "Heirloom Knit Set",
    categoryId: 6,
    price: 260,
    compareAtPrice: null,
    description:
      "A folded trio of knitted layers in cream, oatmeal and oxblood. The warmest corner of the collection.",
    details:
      "Merino wool blend\nSoft hand-feel, low pilling\nSold as a three-piece set\nHand wash cold, dry flat\nMade in Italy",
    imageUrl: "/images/banner-knit.jpg",
    badge: null,
    stock: 9,
    featured: false,
    isActive: true,
    createdAt: new Date(now - day * 2),
  },
  {
    id: 8,
    slug: "marina-linen-bedding",
    name: "Marina Linen Bedding",
    categoryId: 6,
    price: 420,
    compareAtPrice: 480,
    description:
      "Stonewashed linen bedding that gets better with every wash. A quiet, textured base for the room you rest in.",
    details:
      "100% stonewashed French linen\nSet includes duvet cover and two shams\nHidden button closure\nPre-washed for softness\nWoven in Portugal",
    imageUrl: "/images/banner-sleep.jpg",
    badge: "Limited",
    stock: 11,
    featured: false,
    isActive: true,
    createdAt: new Date(now - day),
  },
];

const orders: OrderRecord[] = [
  {
    id: 1,
    reference: "NOV-1042",
    customerName: "Layla Al-Mansoori",
    email: "layla@example.com",
    phone: "+974 5555 1234",
    city: "Doha",
    address: "Villa 12, Al Waab Street",
    note: "Gift wrap please.",
    subtotal: 610,
    deliveryFee: 0,
    total: 610,
    status: "shipped",
    createdAt: new Date(now - day * 3),
  },
  {
    id: 2,
    reference: "NOV-1043",
    customerName: "Hessa Al-Kuwari",
    email: "hessa@example.com",
    phone: "+974 5566 9988",
    city: "Doha",
    address: "Apartment 8B, The Pearl",
    note: "",
    subtotal: 290,
    deliveryFee: 25,
    total: 315,
    status: "new",
    createdAt: new Date(now - day),
  },
];

const orderItems: OrderItemRecord[] = [
  {
    id: 1,
    orderId: 1,
    productId: 1,
    name: "The Everyday Hoodie",
    price: 320,
    quantity: 1,
    imageUrl: "/images/product-hoodie.jpg",
  },
  {
    id: 2,
    orderId: 1,
    productId: 2,
    name: "Classic Pajama Set",
    price: 290,
    quantity: 1,
    imageUrl: "/images/product-pajama.jpg",
  },
  {
    id: 3,
    orderId: 2,
    productId: 3,
    name: "Signature Cap",
    price: 150,
    quantity: 1,
    imageUrl: "/images/cat-caps.jpg",
  },
  {
    id: 4,
    orderId: 2,
    productId: 5,
    name: "Scrunchie",
    price: 60,
    quantity: 1,
    imageUrl: "/images/cat-accessories.jpg",
  },
];

const subscribers: SubscriberRecord[] = [
  { id: 1, email: "noor@example.com", createdAt: new Date(now - day * 12) },
  { id: 2, email: "sara@example.com", createdAt: new Date(now - day * 6) },
  { id: 3, email: "maryam@example.com", createdAt: new Date(now - day * 2) },
];

const globalForDemo = globalThis as typeof globalThis & { __novDemoState?: State };

function state(): State {
  if (!globalForDemo.__novDemoState) {
    globalForDemo.__novDemoState = {
      categories: categories.map((row) => ({ ...row })),
      products: products.map((row) => ({ ...row })),
      orders: orders.map((row) => ({ ...row })),
      orderItems: orderItems.map((row) => ({ ...row })),
      subscribers: subscribers.map((row) => ({ ...row })),
      sequence: 1000,
    };
  }
  return globalForDemo.__novDemoState;
}

function nextId() {
  const current = state();
  current.sequence += 1;
  return current.sequence;
}

function toListItem(product: ProductRow): ProductListItem {
  const category = state().categories.find((row) => row.id === product.categoryId) ?? null;
  return {
    ...product,
    categoryName: category?.name ?? null,
    categorySlug: category?.slug ?? null,
  };
}

/* ── Reads ─────────────────────────────────────────────── */

export function listCategories(): CategoryWithCount[] {
  const current = state();
  return current.categories
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id)
    .map((category) => ({
      ...category,
      productCount: current.products.filter(
        (product) => product.categoryId === category.id && product.isActive,
      ).length,
    }));
}

export function listProducts(options: {
  categorySlug?: string;
  search?: string;
  sort?: string;
  featuredOnly?: boolean;
  includeInactive?: boolean;
  limit?: number;
} = {}): ProductListItem[] {
  const current = state();
  let rows = current.products.map(toListItem);

  if (!options.includeInactive) rows = rows.filter((row) => row.isActive);
  if (options.featuredOnly) rows = rows.filter((row) => row.featured);
  if (options.categorySlug) rows = rows.filter((row) => row.categorySlug === options.categorySlug);

  if (options.search && options.search.trim()) {
    const term = options.search.trim().toLowerCase();
    rows = rows.filter(
      (row) =>
        row.name.toLowerCase().includes(term) ||
        row.description.toLowerCase().includes(term) ||
        (row.categoryName ?? "").toLowerCase().includes(term),
    );
  }

  if (options.sort === "price-asc") rows.sort((a, b) => a.price - b.price);
  else if (options.sort === "price-desc") rows.sort((a, b) => b.price - a.price);
  else if (options.sort === "name") rows.sort((a, b) => a.name.localeCompare(b.name));
  else rows.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || a.id - b.id);

  return options.limit ? rows.slice(0, options.limit) : rows;
}

export function getProductBySlug(slug: string, includeInactive = false): ProductListItem | null {
  const row = state().products.find((product) => product.slug === slug);
  if (!row || (!includeInactive && !row.isActive)) return null;
  return toListItem(row);
}

export function getProductById(id: number): ProductRow | null {
  return state().products.find((product) => product.id === id) ?? null;
}

export function getRelatedProducts(product: ProductListItem, limit = 4): ProductListItem[] {
  const rows = listProducts({
    categorySlug: product.categorySlug ?? undefined,
  }).filter((row) => row.id !== product.id);
  if (rows.length >= limit) return rows.slice(0, limit);
  return listProducts({ limit: limit + 1 }).filter((row) => row.id !== product.id).slice(0, limit);
}

export function listAdminProducts(search?: string): ProductListItem[] {
  const term = search?.trim().toLowerCase();
  const rows = state()
    .products.slice()
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id)
    .map(toListItem);
  return term ? rows.filter((row) => row.name.toLowerCase().includes(term)) : rows;
}

export function listOrders(limit?: number): OrderRecord[] {
  const rows = state()
    .orders.slice()
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id);
  return limit ? rows.slice(0, limit) : rows;
}

export function getOrderByReference(reference: string) {
  const order = state().orders.find((row) => row.reference === reference);
  if (!order) return null;
  return {
    order,
    items: state().orderItems.filter((item) => item.orderId === order.id),
  };
}

export function listOrderItemsFor(orderIds: number[]): OrderItemRecord[] {
  return state().orderItems.filter((item) => orderIds.includes(item.orderId));
}

export function listSubscribers(): SubscriberRecord[] {
  return state().subscribers.slice().sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export function getAdminStats(): AdminStats {
  const current = state();
  return {
    products: current.products.length,
    activeProducts: current.products.filter((product) => product.isActive).length,
    stock: current.products.reduce((sum, product) => sum + product.stock, 0),
    inventoryValue: current.products.reduce((sum, product) => sum + product.stock * product.price, 0),
    orders: current.orders.length,
    pendingOrders: current.orders.filter((order) => order.status === "new").length,
    revenue: current.orders.reduce((sum, order) => sum + order.total, 0),
    subscribers: current.subscribers.length,
    categories: current.categories.length,
  };
}

export function listLowStock(limit = 4) {
  return state()
    .products.slice()
    .sort((a, b) => a.stock - b.stock)
    .slice(0, limit)
    .map((product) => ({
      id: product.id,
      name: product.name,
      stock: product.stock,
      imageUrl: product.imageUrl,
    }));
}

/* ── Writes (process memory only) ──────────────────────── */

export function createOrder(input: {
  customerName: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  note?: string;
  items: { productId: number; quantity: number }[];
}) {
  const current = state();
  const lines = input.items.flatMap((item) => {
    const product = current.products.find((row) => row.id === item.productId && row.isActive);
    if (!product) return [];
    const quantity = Math.max(1, Math.min(20, Number(item.quantity) || 1));
    return [{ product, quantity }];
  });
  if (lines.length === 0) return { ok: false as const, error: "Your bag is empty." };

  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const order: OrderRecord = {
    id: nextId(),
    reference: `NOV-${Math.floor(1000 + Math.random() * 9000)}`,
    customerName: input.customerName.trim(),
    email: input.email.trim(),
    phone: input.phone.trim(),
    city: input.city.trim(),
    address: input.address.trim(),
    note: input.note?.trim() ?? "",
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    status: "new",
    createdAt: new Date(),
  };
  current.orders.push(order);
  for (const line of lines) {
    current.orderItems.push({
      id: nextId(),
      orderId: order.id,
      productId: line.product.id,
      name: line.product.name,
      price: line.product.price,
      quantity: line.quantity,
      imageUrl: line.product.imageUrl,
    });
  }
  return { ok: true as const, reference: order.reference };
}

export function createProduct(input: ProductInput) {
  const current = state();
  const slug = uniqueSlug(input.slug || input.name);
  const product: ProductRow = {
    id: nextId(),
    slug,
    name: input.name.trim(),
    categoryId: input.categoryId ?? null,
    price: Math.max(0, Math.round(Number(input.price) || 0)),
    compareAtPrice: input.compareAtPrice ?? null,
    description: input.description ?? "",
    details: input.details ?? "",
    imageUrl: input.imageUrl ?? "",
    badge: input.badge?.trim() ? input.badge.trim() : null,
    stock: Math.max(0, Math.round(Number(input.stock) || 0)),
    featured: Boolean(input.featured),
    isActive: Boolean(input.isActive),
    createdAt: new Date(),
  };
  current.products.push(product);
  return product;
}

export function updateProduct(id: number, input: ProductInput) {
  const current = state();
  const product = current.products.find((row) => row.id === id);
  if (!product) return null;
  product.slug = uniqueSlug(input.slug || input.name, id);
  product.name = input.name.trim();
  product.categoryId = input.categoryId ?? null;
  product.price = Math.max(0, Math.round(Number(input.price) || 0));
  product.compareAtPrice = input.compareAtPrice ?? null;
  product.description = input.description ?? "";
  product.details = input.details ?? "";
  product.imageUrl = input.imageUrl ?? "";
  product.badge = input.badge?.trim() ? input.badge.trim() : null;
  product.stock = Math.max(0, Math.round(Number(input.stock) || 0));
  product.featured = Boolean(input.featured);
  product.isActive = Boolean(input.isActive);
  return product;
}

export function deleteProduct(id: number) {
  const current = state();
  current.products = current.products.filter((row) => row.id !== id);
}

export function toggleProductActive(id: number) {
  const product = getProductById(id);
  if (product) product.isActive = !product.isActive;
}

export function toggleProductFeatured(id: number) {
  const product = getProductById(id);
  if (product) product.featured = !product.featured;
}

export function createCategory(input: {
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
}) {
  const current = state();
  const category: CategoryRow = {
    id: nextId(),
    name: input.name.trim(),
    slug: uniqueSlug(input.slug || input.name, undefined, true),
    description: input.description ?? "",
    imageUrl: input.imageUrl ?? "",
    sortOrder: Number.isFinite(input.sortOrder) ? input.sortOrder : 99,
  };
  current.categories.push(category);
  return category;
}

export function updateCategory(
  id: number,
  input: { name: string; slug: string; description: string; imageUrl: string; sortOrder: number },
) {
  const category = state().categories.find((row) => row.id === id);
  if (!category) return null;
  category.name = input.name.trim();
  category.slug = uniqueSlug(input.slug || input.name, id, true);
  category.description = input.description ?? "";
  category.imageUrl = input.imageUrl ?? "";
  category.sortOrder = Number.isFinite(input.sortOrder) ? input.sortOrder : 99;
  return category;
}

export function deleteCategory(id: number) {
  const current = state();
  current.categories = current.categories.filter((row) => row.id !== id);
  for (const product of current.products) {
    if (product.categoryId === id) product.categoryId = null;
  }
}

export function updateOrderStatus(id: number, status: string) {
  const order = state().orders.find((row) => row.id === id);
  if (order) order.status = status;
  return Boolean(order);
}

export function subscribe(email: string) {
  const current = state();
  const normalized = email.trim().toLowerCase();
  if (current.subscribers.some((row) => row.email === normalized)) return;
  current.subscribers.push({ id: nextId(), email: normalized, createdAt: new Date() });
}

export function deleteSubscriber(id: number) {
  const current = state();
  current.subscribers = current.subscribers.filter((row) => row.id !== id);
}

function uniqueSlug(base: string, excludeId?: number, category = false) {
  const root = slugify(base) || (category ? "collection" : "piece");
  const pool = category ? state().categories : state().products;
  let candidate = root;
  let counter = 2;
  while (pool.some((row) => row.slug === candidate && row.id !== excludeId)) {
    candidate = `${root}-${counter}`;
    counter += 1;
  }
  return candidate;
}
