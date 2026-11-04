export type AdminResult = { ok: boolean; error?: string; id?: number };

export type ProductInput = {
  name: string;
  slug: string;
  categoryId: number | null;
  price: number;
  compareAtPrice: number | null;
  description: string;
  details: string;
  imageUrl: string;
  badge: string;
  stock: number;
  featured: boolean;
  isActive: boolean;
};

export type CategoryInput = {
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
};

export const ORDER_STATUSES = [
  "new",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  new: "جديد",
  confirmed: "مؤكد",
  shipped: "تم الشحن",
  delivered: "تم التوصيل",
  cancelled: "ملغي",
};

export const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  new: "bg-[#f6e7cf] text-[#7a5320]",
  confirmed: "bg-[#e3ecdd] text-[#3f5c33]",
  shipped: "bg-[#e0e8f0] text-[#2f4a63]",
  delivered: "bg-[#e5e5e5] text-[#3b3b3b]",
  cancelled: "bg-[#f5ded9] text-[#8a3b2c]",
};

export function isOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}
