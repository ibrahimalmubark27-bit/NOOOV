"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "./cart-provider";
import { CheckIcon, MinusIcon, PlusIcon } from "./icons";

type AddToBagProps = {
  item: {
    productId: number;
    slug: string;
    name: string;
    price: number;
    imageUrl: string;
  };
  stock: number;
};

export function AddToBag({ item, stock }: AddToBagProps) {
  const { addItem, count } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const soldOut = stock <= 0;
  const max = Math.max(1, Math.min(10, stock));

  return (
    <div>
      <div className="flex items-stretch gap-3">
        <div className="flex items-center border border-line bg-[#fffdf9]">
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            aria-label="Decrease quantity"
            className="grid h-full w-10 place-items-center text-muted transition hover:text-ink"
          >
            <MinusIcon />
          </button>
          <span className="w-8 text-center text-sm">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.min(max, value + 1))}
            aria-label="Increase quantity"
            className="grid h-full w-10 place-items-center text-muted transition hover:text-ink"
          >
            <PlusIcon />
          </button>
        </div>
        <button
          type="button"
          disabled={soldOut}
          onClick={() => {
            addItem(item, quantity);
            setAdded(true);
            window.setTimeout(() => setAdded(false), 2200);
          }}
          className="btn btn-wine flex-1"
        >
          {soldOut ? "Sold out" : added ? <><CheckIcon /> Added to bag</> : "Add to bag"}
        </button>
      </div>

      <div className="mt-4 flex items-center justify-between text-[10px] tracking-[0.16em] text-muted uppercase">
        <span>{soldOut ? "Join the waitlist" : `${stock} in stock`}</span>
        {added ? (
          <Link href="/cart" className="text-wine underline underline-offset-4">
            View bag ({count})
          </Link>
        ) : (
          <span>Delivery in 2–4 days</span>
        )}
      </div>
    </div>
  );
}
