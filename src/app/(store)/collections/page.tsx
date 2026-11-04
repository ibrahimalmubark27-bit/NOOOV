import Link from "next/link";
import { Photo } from "@/components/photo";
import { ArrowRightIcon } from "@/components/icons";
import { listCategories } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function CollectionsPage() {
  const categories = await listCategories();

  return (
    <div>
      <section className="border-b border-line bg-linen/70">
        <div className="mx-auto max-w-[1440px] px-5 py-12 lg:px-10 lg:py-16">
          <p className="eyebrow text-muted">Collections</p>
          <h1 className="mt-3 max-w-2xl font-serif text-4xl leading-tight lg:text-5xl">
            Small wardrobes, considered.
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-ink/60">
            Each collection begins with a fabric we want to live in — then we cut it into the
            fewest, most useful pieces we can.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-12 lg:px-10 lg:py-16">
        <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Link key={category.id} href={`/collections/${category.slug}`} className="group block">
              <div className="overflow-hidden bg-linen">
                <Photo
                  src={category.imageUrl}
                  alt={category.name}
                  className="aspect-[4/3] w-full object-cover transition-transform duration-[900ms] group-hover:scale-105"
                />
              </div>
              <div className="mt-4 flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-serif text-2xl">{category.name}</h2>
                  <p className="mt-1 text-sm text-ink/55">{category.description}</p>
                </div>
                <span className="mt-1 shrink-0 text-[10px] tracking-[0.18em] text-muted uppercase">
                  {category.productCount} pieces
                </span>
              </div>
              <span className="mt-3 inline-flex items-center gap-2 text-[10px] tracking-[0.22em] text-wine uppercase">
                Explore
                <ArrowRightIcon className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
