import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import { ArrowLeftIcon } from "@/components/icons";
import { listCategories, listProducts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const categories = await listCategories();
  const category = categories.find((row) => row.slug === slug);

  if (!category) notFound();

  const products = await listProducts({ categorySlug: slug });

  return (
    <div>
      <section className="border-b border-line bg-linen/70">
        <div className="mx-auto max-w-[1440px] px-5 py-10 lg:px-10 lg:py-14">
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 text-[10px] tracking-[0.2em] text-muted uppercase transition hover:text-wine"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            All collections
          </Link>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-muted">{category.productCount} pieces</p>
              <h1 className="mt-3 font-serif text-4xl leading-tight lg:text-5xl">{category.name}</h1>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-ink/60">
                {category.description}
              </p>
            </div>
            <Link
              href={`/shop?category=${category.slug}`}
              className="btn btn-outline-ink"
            >
              Shop with filters
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-10 lg:px-10 lg:py-14">
        {products.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product, index) => (
              <ProductCard key={product.id} product={product} priority={index < 4} />
            ))}
          </div>
        ) : (
          <div className="border border-dashed border-line px-6 py-20 text-center">
            <p className="font-serif text-3xl">A quiet shelf for now.</p>
            <p className="mt-3 text-sm text-ink/60">
              Pieces from this collection will appear here once published in the studio.
            </p>
            <Link href="/shop" className="btn btn-outline-ink mt-7">
              Shop all
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
