import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { AddToBag } from "@/components/add-to-bag";
import { Photo } from "@/components/photo";
import { ProductCard } from "@/components/product-card";
import { ArrowLeftIcon } from "@/components/icons";
import { formatPrice } from "@/lib/format";
import { getProductBySlug, getRelatedProducts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug).catch(() => null);
  if (!product) return { title: "NOV — Piece not found" };
  return {
    title: `${product.name} — NOV`,
    description: product.description.slice(0, 150),
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product, 4);
  const details = product.details
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <div>
      <div className="mx-auto max-w-[1440px] px-5 pt-6 lg:px-10">
        <nav className="flex items-center gap-2 text-[10px] tracking-[0.18em] text-muted uppercase">
          <Link href="/" className="transition hover:text-wine">Home</Link>
          <span>/</span>
          <Link href="/shop" className="transition hover:text-wine">Shop</Link>
          {product.categorySlug && (
            <>
              <span>/</span>
              <Link href={`/collections/${product.categorySlug}`} className="transition hover:text-wine">
                {product.categoryName}
              </Link>
            </>
          )}
        </nav>
      </div>

      <section className="mx-auto grid max-w-[1440px] gap-10 px-5 py-8 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:px-10 lg:py-12">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="relative overflow-hidden bg-linen">
            <Photo
              src={product.imageUrl}
              alt={product.name}
              loading="eager"
              className="aspect-[4/5] w-full object-cover"
            />
            {product.badge && (
              <span className="absolute top-4 left-4 bg-cream/90 px-3 py-1.5 text-[9px] tracking-[0.2em] text-wine uppercase">
                {product.badge}
              </span>
            )}
          </div>
        </div>

        <div className="lg:py-6">
          {product.categoryName && (
            <p className="eyebrow text-muted">{product.categoryName}</p>
          )}
          <h1 className="mt-4 font-serif text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.02]">
            {product.name}
          </h1>
          <div className="mt-4 flex items-center gap-3">
            <span className="text-base tracking-wide text-ink">{formatPrice(product.price)}</span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-sm text-muted line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>

          <p className="mt-6 max-w-lg text-sm leading-[1.85] text-ink/70">{product.description}</p>

          <div className="mt-8 border-t border-line pt-8">
            <AddToBag
              stock={product.stock}
              item={{
                productId: product.id,
                slug: product.slug,
                name: product.name,
                price: product.price,
                imageUrl: product.imageUrl,
              }}
            />
          </div>

          <div className="mt-8 border-t border-line pt-6 text-[11px] leading-relaxed text-ink/60">
            <p>Complimentary delivery on orders over QAR 300. A flat QAR 25 within Qatar.</p>
            <p className="mt-1">Fourteen days for exchanges. Gift note available at checkout.</p>
          </div>

          {details.length > 0 && (
            <div className="mt-8 border-t border-line pt-6">
              <h2 className="eyebrow text-ink">Details &amp; care</h2>
              <ul className="mt-4 space-y-2">
                {details.map((line) => (
                  <li key={line} className="flex gap-3 text-sm leading-relaxed text-ink/65">
                    <span className="mt-[9px] h-[3px] w-[3px] shrink-0 rounded-full bg-wine/60" />
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Link
            href="/shop"
            className="mt-8 inline-flex items-center gap-2 text-[10px] tracking-[0.22em] text-muted uppercase transition hover:text-wine"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            Continue shopping
          </Link>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mx-auto max-w-[1440px] px-5 py-12 lg:px-10 lg:py-16">
          <div className="flex items-end justify-between">
            <div>
              <p className="eyebrow text-muted">Complete the wardrobe</p>
              <h2 className="mt-3 font-serif text-3xl lg:text-4xl">You may also like</h2>
            </div>
            <Link href="/shop" className="text-[10px] tracking-[0.22em] text-ink/70 uppercase transition hover:text-wine">
              View all
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
