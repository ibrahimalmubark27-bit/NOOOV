import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { listCategories, listProducts } from "@/lib/queries";

export const dynamic = "force-dynamic";

type SearchParams = { q?: string; category?: string; sort?: string };

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const categorySlug = params.category ?? "";
  const sort = params.sort ?? "newest";

  const [categories, products] = await Promise.all([
    listCategories(),
    listProducts({ search: query, categorySlug: categorySlug || undefined, sort }),
  ]);

  const activeCategory = categories.find((category) => category.slug === categorySlug);

  return (
    <div>
      <section className="border-b border-line bg-linen/70">
        <div className="mx-auto max-w-[1440px] px-5 py-12 lg:px-10 lg:py-16">
          <p className="eyebrow text-muted">{activeCategory ? "Collection" : "The collection"}</p>
          <h1 className="mt-3 font-serif text-4xl leading-tight lg:text-5xl">
            {activeCategory ? activeCategory.name : "Everyday essentials."}
          </h1>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink/60">
            {activeCategory
              ? activeCategory.description
              : "Heavyweight cotton, breathable sleepwear and quiet accessories — made in small batches to be worn often."}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-8 lg:px-10">
        <div className="flex flex-col gap-5 border-b border-line pb-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="no-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1">
            <Link
              href={{ pathname: "/shop", query: query ? { q: query } : {} }}
              className={`shrink-0 border px-4 py-2 text-[10px] tracking-[0.18em] uppercase transition ${
                categorySlug
                  ? "border-line text-ink/70 hover:border-ink"
                  : "border-wine bg-wine text-cream"
              }`}
            >
              All
            </Link>
            {categories.map((category) => (
              <Link
                key={category.id}
                href={{ pathname: "/shop", query: { category: category.slug, ...(query ? { q: query } : {}) } }}
                className={`shrink-0 border px-4 py-2 text-[10px] tracking-[0.18em] uppercase transition ${
                  categorySlug === category.slug
                    ? "border-wine bg-wine text-cream"
                    : "border-line text-ink/70 hover:border-ink"
                }`}
              >
                {category.name}
              </Link>
            ))}
          </div>

          <form action="/shop" method="get" className="flex flex-wrap items-center gap-2">
            {categorySlug && <input type="hidden" name="category" value={categorySlug} />}
            <input
              type="search"
              name="q"
              defaultValue={query}
              placeholder="Search the collection"
              className="w-44 border border-line bg-[#fffdf9] px-3 py-2 text-xs placeholder:text-muted/70 focus:border-wine focus:outline-none"
            />
            <select
              name="sort"
              defaultValue={sort}
              className="border border-line bg-[#fffdf9] px-3 py-2 text-[10px] tracking-[0.14em] uppercase focus:border-wine focus:outline-none"
            >
              <option value="newest">Newest</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="name">Name</option>
            </select>
            <button type="submit" className="border border-ink px-4 py-2 text-[10px] tracking-[0.18em] uppercase transition hover:bg-ink hover:text-cream">
              Apply
            </button>
          </form>
        </div>

        <div className="mt-4 flex items-center justify-between text-[10px] tracking-[0.18em] text-muted uppercase">
          <span>{products.length} pieces</span>
          {query && <span>Results for “{query}”</span>}
        </div>

        {products.length > 0 ? (
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product, index) => (
              <ProductCard key={product.id} product={product} priority={index < 4} />
            ))}
          </div>
        ) : (
          <div className="mt-10 border border-dashed border-line px-6 py-20 text-center">
            <p className="font-serif text-3xl">Nothing here yet.</p>
            <p className="mx-auto mt-3 max-w-sm text-sm text-ink/60">
              We could not find a piece matching your search. Try another category or explore the
              full collection.
            </p>
            <Link href="/shop" className="btn btn-outline-ink mt-7">
              View all pieces
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
