import Link from "next/link";
import { notFound } from "next/navigation";
import { Photo } from "@/components/photo";
import { CheckIcon } from "@/components/icons";
import { formatDate, formatPrice } from "@/lib/format";
import { getOrderByReference } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function OrderPage({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;
  const result = await getOrderByReference(reference);

  if (!result) notFound();

  const { order, items } = result;

  return (
    <div className="mx-auto max-w-3xl px-5 py-14 lg:py-20">
      <div className="flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-wine text-cream">
          <CheckIcon className="h-4 w-4" />
        </span>
        <div>
          <p className="eyebrow text-muted">Order confirmed</p>
          <p className="text-[11px] tracking-[0.16em] text-ink/60 uppercase">
            Reference {order.reference} · {formatDate(order.createdAt)}
          </p>
        </div>
      </div>

      <h1 className="mt-6 font-serif text-4xl leading-tight lg:text-5xl">
        Thank you, {order.customerName.split(" ")[0]}.
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink/65">
        Your pieces are being prepared in the studio. We will email {order.email} with tracking
        details as soon as they leave us — usually within one working day.
      </p>

      <div className="mt-10 border border-line">
        <div className="flex items-center justify-between border-b border-line bg-linen/60 px-5 py-3">
          <span className="eyebrow text-ink">Your pieces</span>
          <span className="text-[10px] tracking-[0.16em] text-muted uppercase">
            {items.length} {items.length === 1 ? "piece" : "pieces"}
          </span>
        </div>
        <ul className="divide-y divide-line/80">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-4 px-5 py-4">
              <div className="w-14 shrink-0 overflow-hidden bg-linen">
                <Photo src={item.imageUrl} alt={item.name} className="aspect-[4/5] w-full object-cover" />
              </div>
              <div className="flex-1">
                <p className="text-[11px] tracking-[0.14em] uppercase">{item.name}</p>
                <p className="mt-1 text-[11px] text-muted">Quantity {item.quantity}</p>
              </div>
              <span className="text-sm">{formatPrice(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-2 border-t border-line px-5 py-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink/60">Subtotal</dt>
            <dd>{formatPrice(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink/60">Delivery</dt>
            <dd>{order.deliveryFee === 0 ? "Complimentary" : formatPrice(order.deliveryFee)}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-2 text-base">
            <dt>Total</dt>
            <dd>{formatPrice(order.total)}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div className="border border-line p-5">
          <p className="eyebrow text-muted">Delivery to</p>
          <p className="mt-2 text-sm leading-relaxed text-ink/70">
            {order.customerName}
            <br />
            {order.address}
            <br />
            {order.city}
            <br />
            {order.phone}
          </p>
        </div>
        <div className="border border-line p-5">
          <p className="eyebrow text-muted">Status</p>
          <p className="mt-2 text-sm capitalize text-ink/70">{order.status}</p>
          {order.note && (
            <>
              <p className="eyebrow mt-4 text-muted">Note</p>
              <p className="mt-2 text-sm leading-relaxed text-ink/70">{order.note}</p>
            </>
          )}
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/shop" className="btn btn-wine">Continue shopping</Link>
        <Link href="/" className="btn btn-outline-ink">Back home</Link>
      </div>
    </div>
  );
}
