import Link from "next/link";
import { Photo } from "@/components/photo";
import { OrderStatusSelect } from "@/components/admin/order-status-select";
import { ORDER_STATUS_LABELS, isOrderStatus } from "@/lib/admin-types";
import { formatDate, formatDateTime, formatPrice, formatQar } from "@/lib/format";
import {
  getAdminStats,
  listAdminProducts,
  listLowStock,
  listOrders,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [stats, orders, products, lowStock] = await Promise.all([
    getAdminStats(),
    listOrders(5),
    listAdminProducts(),
    listLowStock(4),
  ]);

  const cards = [
    { label: "المنتجات", value: stats.products, hint: `${stats.activeProducts} منشور`, href: "/admin/products" },
    { label: "قطع في المخزون", value: stats.stock, hint: "إجمالي القطع المتاحة", href: "/admin/products" },
    { label: "قيمة المخزون", value: formatQar(stats.inventoryValue), hint: "بسعر البيع", href: "/admin/products" },
    { label: "الطلبات", value: stats.orders, hint: `${stats.pendingOrders} بانتظار التأكيد`, href: "/admin/orders" },
    { label: "المبيعات", value: formatQar(stats.revenue), hint: "إجمالي الطلبات", href: "/admin/orders" },
    { label: "المشتركون", value: stats.subscribers, hint: "في قائمة البريد", href: "/admin/subscribers" },
  ];

  const recentProducts = products.slice(0, 4);

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] tracking-[0.24em] text-muted uppercase">NOV Studio</p>
          <h1 className="mt-2 font-serif text-3xl text-ink lg:text-4xl">لوحة التحكم</h1>
          <p className="mt-2 text-sm text-ink/55">
            نظرة سريعة على المتجر — {stats.categories} تصنيفًا و{stats.products} منتجًا.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/products/new" className="btn btn-wine">
            إضافة منتج
          </Link>
          <Link href="/shop" target="_blank" className="btn btn-outline-ink">
            عرض المتجر
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="rounded border border-[#e2d8ca] bg-white p-4 transition hover:border-wine/40 hover:shadow-sm"
          >
            <p className="text-[10px] tracking-[0.16em] text-muted uppercase">{card.label}</p>
            <p className="mt-2 font-serif text-2xl text-ink lg:text-[28px]" dir="ltr" style={{ textAlign: "right" }}>
              {card.value}
            </p>
            <p className="mt-1 text-[10px] text-ink/45">{card.hint}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        <div className="rounded border border-[#e2d8ca] bg-white">
          <div className="flex items-center justify-between border-b border-[#eee6da] px-5 py-4">
            <h2 className="font-serif text-lg text-ink">آخر الطلبات</h2>
            <Link href="/admin/orders" className="text-[11px] text-wine underline underline-offset-4">
              كل الطلبات
            </Link>
          </div>
          {orders.length === 0 ? (
            <p className="px-5 py-8 text-sm text-ink/50">لا توجد طلبات بعد.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-right text-sm">
                <thead>
                  <tr className="text-[10px] tracking-[0.14em] text-muted uppercase">
                    <th className="px-5 py-3 font-normal">الطلب</th>
                    <th className="px-3 py-3 font-normal">العميل</th>
                    <th className="px-3 py-3 font-normal">الإجمالي</th>
                    <th className="px-5 py-3 font-normal">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f1ebe1]">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-[#faf6ef]">
                      <td className="px-5 py-3">
                        <span className="block text-xs text-ink" dir="ltr">{order.reference}</span>
                        <span className="text-[10px] text-muted">{formatDate(order.createdAt)}</span>
                      </td>
                      <td className="px-3 py-3 text-xs text-ink/70">{order.customerName}</td>
                      <td className="px-3 py-3 text-xs" dir="ltr">{formatPrice(order.total)}</td>
                      <td className="px-5 py-3">
                        <OrderStatusSelect orderId={order.id} status={order.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded border border-[#e2d8ca] bg-white">
          <div className="flex items-center justify-between border-b border-[#eee6da] px-5 py-4">
            <h2 className="font-serif text-lg text-ink">مخزون منخفض</h2>
            <span className="text-[10px] tracking-[0.14em] text-muted uppercase">≤ 15 قطعة</span>
          </div>
          {lowStock.length === 0 ? (
            <p className="px-5 py-8 text-sm text-ink/50">كل المنتجات بمخزون جيد.</p>
          ) : (
            <ul className="divide-y divide-[#f1ebe1]">
              {lowStock.map((item) => (
                <li key={item.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="h-12 w-10 shrink-0 overflow-hidden bg-linen">
                    <Photo src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                  </div>
                  <span className="min-w-0 flex-1 truncate text-xs text-ink/75">{item.name}</span>
                  <span
                    className={`rounded px-2 py-1 text-[10px] ${
                      item.stock === 0
                        ? "bg-[#f5ded9] text-[#8a3b2c]"
                        : "bg-[#f6e7cf] text-[#7a5320]"
                    }`}
                  >
                    {item.stock} قطعة
                  </span>
                </li>
              ))}
            </ul>
          )}
          <div className="border-t border-[#eee6da] px-5 py-3">
            <Link href="/admin/products" className="text-[11px] text-wine underline underline-offset-4">
              إدارة المخزون
            </Link>
          </div>
        </div>
      </div>

      <div className="rounded border border-[#e2d8ca] bg-white">
        <div className="flex items-center justify-between border-b border-[#eee6da] px-5 py-4">
          <h2 className="font-serif text-lg text-ink">أحدث المنتجات</h2>
          <Link href="/admin/products" className="text-[11px] text-wine underline underline-offset-4">
            إدارة المنتجات
          </Link>
        </div>
        <ul className="divide-y divide-[#f1ebe1]">
          {recentProducts.map((product) => (
            <li key={product.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
              <div className="h-14 w-11 shrink-0 overflow-hidden bg-linen">
                <Photo src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs text-ink">{product.name}</p>
                <p className="text-[10px] text-muted">
                  {product.categoryName ?? "بدون تصنيف"} · أضيف {formatDateTime(product.createdAt)}
                </p>
              </div>
              <span className="text-xs" dir="ltr">{formatPrice(product.price)}</span>
              <span className="text-[10px] text-muted">{product.stock} بالمخزون</span>
              <Link
                href={`/admin/products/${product.id}`}
                className="border border-[#ded4c6] px-3 py-1.5 text-[10px] text-ink/70 transition hover:border-wine"
              >
                تعديل
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
