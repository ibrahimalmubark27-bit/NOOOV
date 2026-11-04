import { OrderStatusSelect } from "@/components/admin/order-status-select";
import { Photo } from "@/components/photo";
import { formatDateTime, formatPrice } from "@/lib/format";
import { listOrderItemsFor, listOrders } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const orders = await listOrders();
  const items = await listOrderItemsFor(orders.map((order) => order.id));
  const pending = orders.filter((order) => order.status === "new").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-ink">الطلبات</h1>
        <p className="mt-1 text-sm text-ink/55">
          {orders.length} طلبًا · {pending} بانتظار التأكيد
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="rounded border border-dashed border-[#d8cbbc] px-6 py-16 text-center">
          <p className="font-serif text-2xl text-ink">لا توجد طلبات بعد</p>
          <p className="mt-2 text-sm text-ink/55">
            ستظهر الطلبات هنا مباشرة بعد إتمام أي عملية شراء من المتجر.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const orderLines = items.filter((item) => item.orderId === order.id);
            return (
              <div key={order.id} className="rounded border border-[#e2d8ca] bg-white">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eee6da] px-5 py-4">
                  <div>
                    <p className="text-sm text-ink" dir="ltr">{order.reference}</p>
                    <p className="text-[10px] text-muted">{formatDateTime(order.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-ink" dir="ltr">{formatPrice(order.total)}</span>
                    <OrderStatusSelect orderId={order.id} status={order.status} />
                  </div>
                </div>

                <div className="grid gap-5 px-5 py-4 lg:grid-cols-[1fr_1.2fr]">
                  <div className="text-xs leading-relaxed text-ink/65">
                    <p className="text-sm text-ink">{order.customerName}</p>
                    <p dir="ltr">{order.email}</p>
                    <p dir="ltr">{order.phone}</p>
                    <p className="mt-1">
                      {order.address}
                      {order.city ? `، ${order.city}` : ""}
                    </p>
                    {order.note && (
                      <p className="mt-2 rounded bg-[#faf6ef] px-3 py-2 text-[11px] text-ink/60">
                        ملاحظة: {order.note}
                      </p>
                    )}
                  </div>

                  <div>
                    <ul className="divide-y divide-[#f1ebe1]">
                      {orderLines.map((item) => (
                        <li key={item.id} className="flex items-center gap-3 py-2">
                          <div className="h-12 w-10 shrink-0 overflow-hidden bg-linen">
                            <Photo src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs text-ink/80">{item.name}</p>
                            <p className="text-[10px] text-muted">الكمية {item.quantity}</p>
                          </div>
                          <span className="text-xs" dir="ltr">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-2 flex justify-between border-t border-[#eee6da] pt-2 text-[11px] text-ink/60">
                      <span dir="ltr">
                        الشحن: {order.deliveryFee === 0 ? "مجاني" : formatPrice(order.deliveryFee)}
                      </span>
                      <span dir="ltr">المجموع: {formatPrice(order.total)}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
