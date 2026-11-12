/** Shared read models used by both the database and the demo data source. */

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

export type CategoryWithCount = {
  id: number;
  slug: string;
  name: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
  productCount: number;
};

export type OrderRecord = {
  id: number;
  reference: string;
  customerName: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  note: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: string;
  createdAt: Date;
};

export type OrderItemRecord = {
  id: number;
  orderId: number;
  productId: number | null;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
};

export type SubscriberRecord = {
  id: number;
  email: string;
  createdAt: Date;
};

export type AdminStats = {
  products: number;
  activeProducts: number;
  stock: number;
  inventoryValue: number;
  orders: number;
  pendingOrders: number;
  revenue: number;
  subscribers: number;
  categories: number;
};
