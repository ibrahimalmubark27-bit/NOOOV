"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart-provider";
import { Photo } from "@/components/photo";
import { ArrowLeftIcon } from "@/components/icons";
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD, formatPrice } from "@/lib/format";

const initialForm = {
  customerName: "",
  email: "",
  phone: "",
  city: "Doha",
  address: "",
  note: "",
};

export default function CheckoutPage() {
  const { items, ready, subtotal, clear } = useCart();
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const delivery = subtotal >= FREE_DELIVERY_THRESHOLD || subtotal === 0 ? 0 : DELIVERY_FEE;
  const total = subtotal + delivery;

  function update(key: keyof typeof initialForm, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
        }),
      });
      const payload = (await response.json()) as { ok?: boolean; reference?: string; error?: string };
      if (!response.ok || !payload.ok || !payload.reference) {
        setError(payload.error ?? "We could not place your order. Please try again.");
        setPending(false);
        return;
      }
      clear();
      router.push(`/order/${payload.reference}`);
    } catch {
      setError("We could not place your order. Please try again.");
      setPending(false);
    }
  }

  if (ready && items.length === 0) {
    return (
      <div className="mx-auto max-w-md px-5 py-24 text-center">
        <p className="eyebrow text-muted">Checkout</p>
        <h1 className="mt-4 font-serif text-4xl">Your bag is empty.</h1>
        <p className="mt-3 text-sm text-ink/60">
          Add a piece to your bag before continuing to checkout.
        </p>
        <Link href="/shop" className="btn btn-wine mt-7">
          Shop the collection
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-10 lg:px-10 lg:py-14">
      <Link
        href="/cart"
        className="inline-flex items-center gap-2 text-[10px] tracking-[0.2em] text-muted uppercase transition hover:text-wine"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" />
        Back to bag
      </Link>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-muted">Checkout</p>
          <h1 className="mt-3 font-serif text-4xl lg:text-5xl">Delivery details</h1>
        </div>
        <p className="text-[10px] tracking-[0.18em] text-muted uppercase">
          Step 1 of 1 · Cash on delivery
        </p>
      </div>

      <form onSubmit={submit} className="mt-10 grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
        <div className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="label">Full name</label>
              <input
                id="name"
                required
                value={form.customerName}
                onChange={(event) => update("customerName", event.target.value)}
                className="field"
                placeholder="Your name"
              />
            </div>
            <div>
              <label htmlFor="email" className="label">Email</label>
              <input
                id="email"
                type="email"
                required
                value={form.email}
                onChange={(event) => update("email", event.target.value)}
                className="field"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label htmlFor="phone" className="label">Phone</label>
              <input
                id="phone"
                required
                value={form.phone}
                onChange={(event) => update("phone", event.target.value)}
                className="field"
                placeholder="+974 ..."
              />
            </div>
            <div>
              <label htmlFor="city" className="label">City</label>
              <input
                id="city"
                value={form.city}
                onChange={(event) => update("city", event.target.value)}
                className="field"
                placeholder="Doha"
              />
            </div>
          </div>
          <div>
            <label htmlFor="address" className="label">Address</label>
            <input
              id="address"
              required
              value={form.address}
              onChange={(event) => update("address", event.target.value)}
              className="field"
              placeholder="Street, building, apartment"
            />
          </div>
          <div>
            <label htmlFor="note" className="label">Order note (optional)</label>
            <textarea
              id="note"
              rows={4}
              value={form.note}
              onChange={(event) => update("note", event.target.value)}
              className="field resize-none"
              placeholder="Gift wrapping, delivery timing, anything else…"
            />
          </div>
          {error && (
            <p role="alert" className="border border-[#c9958a] bg-[#f7e6e1] px-4 py-3 text-sm text-[#7c3b2e]">
              {error}
            </p>
          )}
          <p className="text-[11px] leading-relaxed text-muted">
            Payment is collected on delivery. By placing the order you agree to our exchanges
            policy of fourteen days on unworn pieces.
          </p>
        </div>

        <aside className="h-fit border border-line bg-linen/50 p-6 lg:sticky lg:top-28 lg:p-8">
          <h2 className="eyebrow text-ink">Your bag</h2>
          <ul className="mt-5 divide-y divide-line/80">
            {items.map((item) => (
              <li key={item.productId} className="flex gap-3 py-3">
                <div className="w-14 shrink-0 overflow-hidden bg-linen">
                  <Photo src={item.imageUrl} alt={item.name} className="aspect-[4/5] w-full object-cover" />
                </div>
                <div className="flex-1">
                  <p className="text-[11px] tracking-[0.12em] uppercase">{item.name}</p>
                  <p className="mt-1 text-[11px] text-muted">Qty {item.quantity}</p>
                </div>
                <span className="text-[12px]">{formatPrice(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-3 border-t border-line pt-4 text-sm">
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
              <dd>{formatPrice(total)}</dd>
            </div>
          </dl>
          <button type="submit" disabled={pending || !ready} className="btn btn-wine mt-6 w-full">
            {pending ? "Placing order…" : "Place order"}
          </button>
        </aside>
      </form>
    </div>
  );
}
