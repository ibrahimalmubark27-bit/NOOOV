"use client";

import Link from "next/link";
import { useCart } from "@/components/cart-provider";
import { Photo } from "@/components/photo";
import { MinusIcon, PlusIcon, TrashIcon } from "@/components/icons";
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD, formatPrice } from "@/lib/format";

export default function CartPage() {
  const { items, ready, subtotal, updateQuantity, removeItem } = useCart();
  const delivery = subtotal >= FREE_DELIVERY_THRESHOLD || subtotal === 0 ? 0 : DELIVERY_FEE;
  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  return (
    <div>
      <section className="border-b border-line bg-linen/70">
        <div className="mx-auto max-w-[1440px] px-5 py-10 lg:px-10 lg:py-14">
          <p className="eyebrow text-muted">Your selection</p>
          <h1 className="mt-3 font-serif text-4xl lg:text-5xl">Shopping bag</h1>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-10 lg:px-10 lg:py-14">
        {!ready ? (
          <p className="text-sm text-muted">Opening your bag…</p>
        ) : items.length === 0 ? (
          <div className="mx-auto max-w-md border border-dashed border-line px-6 py-16 text-center">
            <p className="font-serif text-3xl">Your bag is quiet.</p>
            <p className="mt-3 text-sm leading-relaxed text-ink/60">
              Add a piece you will reach for every day — our hoodies and sleepwear are a good place
              to begin.
            </p>
            <Link href="/shop" className="btn btn-wine mt-7">
              Shop the collection
            </Link>
          </div>
        ) : (
          <div className="grid gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
            <div>
              <div className="hidden grid-cols-[1.8fr_0.6fr_0.8fr_0.4fr] border-b border-line pb-3 text-[10px] tracking-[0.2em] text-muted uppercase sm:grid">
                <span>Piece</span>
                <span className="text-center">Quantity</span>
                <span className="text-right">Total</span>
                <span />
              </div>
              <ul className="divide-y divide-line">
                {items.map((item) => (
                  <li
                    key={item.productId}
                    className="grid grid-cols-[88px_1fr] gap-4 py-5 sm:grid-cols-[1.8fr_0.6fr_0.8fr_0.4fr] sm:items-center"
                  >
                    <div className="flex items-center gap-4">
                      <Link href={`/product/${item.slug}`} className="w-[88px] shrink-0 overflow-hidden bg-linen">
                        <Photo src={item.imageUrl} alt={item.name} className="aspect-[4/5] w-full object-cover" />
                      </Link>
                      <div>
                        <Link
                          href={`/product/${item.slug}`}
                          className="text-[11px] tracking-[0.16em] uppercase transition hover:text-wine"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-1 text-[12px] text-muted">{formatPrice(item.price)}</p>
                        <p className="mt-1 text-[10px] tracking-[0.14em] text-muted/80 uppercase">
                          One size
                        </p>
                      </div>
                    </div>

                    <div className="col-span-2 flex items-center justify-between sm:col-span-1 sm:justify-center">
                      <div className="flex items-center border border-line bg-[#fffdf9]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          aria-label={`Decrease ${item.name}`}
                          className="grid h-9 w-9 place-items-center text-muted transition hover:text-ink"
                        >
                          <MinusIcon />
                        </button>
                        <span className="w-8 text-center text-sm">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          aria-label={`Increase ${item.name}`}
                          className="grid h-9 w-9 place-items-center text-muted transition hover:text-ink"
                        >
                          <PlusIcon />
                        </button>
                      </div>
                      <span className="text-sm sm:hidden">{formatPrice(item.price * item.quantity)}</span>
                    </div>

                    <span className="hidden text-right text-sm sm:block">
                      {formatPrice(item.price * item.quantity)}
                    </span>

                    <div className="col-span-2 flex justify-end sm:col-span-1">
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        aria-label={`Remove ${item.name}`}
                        className="text-muted transition hover:text-wine"
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <Link
                href="/shop"
                className="mt-8 inline-flex items-center gap-2 text-[10px] tracking-[0.22em] text-muted uppercase transition hover:text-wine"
              >
                Continue shopping
              </Link>
            </div>

            <aside className="h-fit border border-line bg-linen/50 p-6 lg:sticky lg:top-28 lg:p-8">
              <h2 className="eyebrow text-ink">Order summary</h2>
              <dl className="mt-6 space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-ink/60">Subtotal</dt>
                  <dd>{formatPrice(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink/60">Delivery</dt>
                  <dd>{delivery === 0 ? "Complimentary" : formatPrice(delivery)}</dd>
                </div>
                <div className="flex justify-between border-t border-line pt-3 text-base">
                  <dt>Total</dt>
                  <dd>{formatPrice(subtotal + delivery)}</dd>
                </div>
              </dl>

              {remaining > 0 && (
                <p className="mt-4 bg-cream px-3 py-2 text-[11px] leading-relaxed text-wine/80">
                  Add {formatPrice(remaining)} more for complimentary delivery.
                </p>
              )}

              <Link href="/checkout" className="btn btn-wine mt-6 w-full">
                Checkout
              </Link>
              <p className="mt-4 text-center text-[10px] tracking-[0.14em] text-muted uppercase">
                Cash on delivery · Secure checkout
              </p>
            </aside>
          </div>
        )}
      </section>
    </div>
  );
}
