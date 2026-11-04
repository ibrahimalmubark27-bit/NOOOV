import Link from "next/link";
import type { ProductListItem } from "@/lib/queries";
import { formatPrice } from "@/lib/format";
import { Photo } from "./photo";
import { QuickAdd } from "./quick-add";

export function ProductCard({
  product,
  priority = false,
}: {
  product: ProductListItem;
  priority?: boolean;
}) {
  const soldOut = product.stock <= 0;

  return (
    <article className="group">
      <div className="relative overflow-hidden bg-linen">
        <Link
          href={`/product/${product.slug}`}
          className="product-media relative block"
          aria-label={product.name}
        >
          <Photo
            src={product.imageUrl}
            alt={product.name}
            loading={priority ? "eager" : "lazy"}
            className="aspect-[4/5] w-full object-cover"
          />
          {soldOut && (
            <span className="absolute inset-0 flex items-center justify-center bg-cream/60 text-[10px] tracking-[0.28em] uppercase">
              Sold out
            </span>
          )}
        </Link>
        {product.badge && !soldOut && (
          <span className="absolute top-3 left-3 bg-cream/90 px-2 py-1 text-[9px] tracking-[0.2em] text-wine uppercase">
            {product.badge}
          </span>
        )}
        <QuickAdd
          disabled={soldOut}
          item={{
            productId: product.id,
            slug: product.slug,
            name: product.name,
            price: product.price,
            imageUrl: product.imageUrl,
          }}
        />
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div>
          <Link
            href={`/product/${product.slug}`}
            className="text-[11px] tracking-[0.16em] uppercase transition hover:text-wine"
          >
            {product.name}
          </Link>
          <p className="mt-1 text-[12px] text-muted">
            {formatPrice(product.price)}
            {product.compareAtPrice && product.compareAtPrice > product.price ? (
              <span className="ml-2 line-through opacity-60">
                {formatPrice(product.compareAtPrice)}
              </span>
            ) : null}
          </p>
        </div>
        {product.categoryName && (
          <span className="hidden text-[9px] tracking-[0.18em] text-muted/80 uppercase sm:block">
            {product.categoryName}
          </span>
        )}
      </div>
    </article>
  );
}
