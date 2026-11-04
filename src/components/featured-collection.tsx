"use client";

import { useState } from "react";
import Link from "next/link";
import type { ProductListItem } from "@/lib/queries";
import { ProductCard } from "@/components/product-card";
import { ArrowRightIcon } from "@/components/icons";

const PALETTES: Record<string, { hex: string; name: string }[]> = {
  hoodies: [
    { hex: "#eee4d3", name: "Oat" },
    { hex: "#cfc3b1", name: "Sand" },
    { hex: "#3d1a20", name: "Oxblood" },
  ],
  sleepwear: [
    { hex: "#3d1a20", name: "Oxblood" },
    { hex: "#d9cdba", name: "Stripe" },
    { hex: "#b6a894", name: "Clay" },
  ],
  caps: [
    { hex: "#3d1a20", name: "Oxblood" },
    { hex: "#d9cdba", name: "Oat" },
    { hex: "#8d8175", name: "Stone" },
  ],
  bags: [
    { hex: "#b9a58c", name: "Sand" },
    { hex: "#e6dcc9", name: "Cream" },
    { hex: "#fbf8f2", name: "Ivory" },
  ],
  accessories: [
    { hex: "#3d1a20", name: "Oxblood" },
    { hex: "#efe6d6", name: "Cream" },
    { hex: "#c8bba8", name: "Sand" },
  ],
  essentials: [
    { hex: "#efe6d6", name: "Cream" },
    { hex: "#b6a894", name: "Clay" },
    { hex: "#3d1a20", name: "Oxblood" },
  ],
};

const FALLBACK = [
  { hex: "#e8dfd1", name: "Oat" },
  { hex: "#c9bdab", name: "Sand" },
  { hex: "#3d1a20", name: "Oxblood" },
];

export function FeaturedCollection({ products }: { products: ProductListItem[] }) {
  const [selected, setSelected] = useState<Record<number, number>>({});

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-5 lg:px-10 lg:py-20">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-muted">Featured collection</p>
          <h2 className="mt-3 font-serif text-3xl lg:text-4xl">The pieces you reach for.</h2>
        </div>
        <Link
          href="/shop"
          className="group inline-flex items-center gap-2 text-[10px] tracking-[0.22em] text-ink/70 uppercase transition hover:text-wine"
        >
          View all
          <ArrowRightIcon className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
        </Link>
      </div>

      <div className="mt-9 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-5">
        {products.map((product, index) => {
          const swatches = PALETTES[product.categorySlug ?? ""] ?? FALLBACK;
          const active = selected[product.id] ?? index % swatches.length;

          return (
            <div key={product.id}>
              <ProductCard product={product} priority={index < 2} />
              {swatches.length > 0 && (
                <div className="mt-3 flex items-center gap-2" aria-label="Colours">
                  {swatches.map((swatch, swatchIndex) => (
                    <button
                      key={swatch.name}
                      type="button"
                      onClick={() =>
                        setSelected((current) => ({ ...current, [product.id]: swatchIndex }))
                      }
                      aria-label={`${product.name} — ${swatch.name}`}
                      aria-pressed={active === swatchIndex}
                      title={swatch.name}
                      className={`h-[9px] w-[9px] rounded-full transition ${
                        active === swatchIndex
                          ? "ring-1 ring-ink/60 ring-offset-[3px] ring-offset-cream"
                          : "opacity-80 hover:opacity-100"
                      }`}
                      style={{
                        backgroundColor: swatch.hex,
                        boxShadow:
                          swatch.hex === "#fbf8f2" || swatch.hex === "#efe6d6"
                            ? "inset 0 0 0 1px rgba(43,37,35,0.18)"
                            : undefined,
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
