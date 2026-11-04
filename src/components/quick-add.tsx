"use client";

import { useState } from "react";
import { useCart, type CartItem } from "./cart-provider";
import { CheckIcon, PlusIcon } from "./icons";

export function QuickAdd({
  item,
  disabled,
}: {
  item: Omit<CartItem, "quantity">;
  disabled?: boolean;
}) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  if (disabled) return null;

  return (
    <button
      type="button"
      onClick={() => {
        addItem(item, 1);
        setAdded(true);
        window.setTimeout(() => setAdded(false), 1600);
      }}
      className="absolute right-3 bottom-3 z-10 inline-flex items-center gap-2 bg-cream/95 px-3 py-2 text-[9px] tracking-[0.2em] text-ink uppercase shadow-sm backdrop-blur transition hover:bg-wine hover:text-cream"
    >
      {added ? <CheckIcon className="h-3.5 w-3.5" /> : <PlusIcon className="h-3.5 w-3.5" />}
      {added ? "Added" : "Add"}
    </button>
  );
}
