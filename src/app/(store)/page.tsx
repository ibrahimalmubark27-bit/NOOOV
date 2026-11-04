import Link from "next/link";
import { FeaturedCollection } from "@/components/featured-collection";
import { ProductCard } from "@/components/product-card";
import { Photo } from "@/components/photo";
import { ArrowRightIcon } from "@/components/icons";
import { listCategories, listProducts, type CategoryWithCount, type ProductListItem } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let categories: CategoryWithCount[] = [];
  let featured: ProductListItem[] = [];
  let latest: ProductListItem[] = [];

  try {
    [categories, featured, latest] = await Promise.all([
      listCategories(),
      listProducts({ featuredOnly: true, limit: 5 }),
      listProducts({ limit: 8 }),
    ]);
  } catch {
    categories = [];
    featured = [];
    latest = [];
  }

  if (featured.length === 0) featured = latest.slice(0, 5);
  const newIn = latest.filter((product) => !featured.some((item) => item.id === product.id)).slice(0, 4);
  const strip = categories.slice(0, 5);
  const sleepwear = categories.find((category) => category.slug === "sleepwear");
  const essentials = categories.find((category) => category.slug === "essentials");

  return (
    <div>
      {/* Hero */}
      <section className="relative h-[78vh] max-h-[760px] min-h-[540px] w-full overflow-hidden">
        <Photo
          src="/images/hero.jpg"
          alt="Folded cream hoodie in an oatmeal gift box"
          loading="eager"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#f4ecdf]/95 via-[#f4ecdf]/55 to-transparent lg:to-transparent" />
        <div className="relative mx-auto flex h-full max-w-[1440px] flex-col justify-center px-6 lg:px-16">
          <p className="eyebrow fade-up text-wine/80">AW Collection</p>
          <h1 className="fade-up mt-6 max-w-2xl font-serif text-[clamp(2.9rem,6vw,5.2rem)] leading-[0.95] text-wine">
            Comfort
            <br />
            for every you.
          </h1>
          <p className="fade-up mt-6 max-w-xs text-sm leading-relaxed text-ink/75">
            Timeless pieces, made to be part of your everyday.
          </p>
          <div className="fade-up mt-9">
            <Link href="/shop" className="btn btn-outline-ink backdrop-blur-[2px]">
              Shop now
            </Link>
          </div>
        </div>
      </section>

      {/* Category strip */}
      <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-5 lg:px-10 lg:py-14">
        <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-5">
          {strip.map((category) => (
            <Link key={category.id} href={`/collections/${category.slug}`} className="group">
              <div className="overflow-hidden bg-linen">
                <Photo
                  src={category.imageUrl}
                  alt={category.name}
                  className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <p className="mt-4 text-center text-[10px] tracking-[0.22em] uppercase transition group-hover:text-wine">
                {category.name}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Promo banners */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-5 lg:px-10">
        <div className="grid gap-3 lg:grid-cols-[1.5fr_1fr] lg:gap-5">
          <Link
            href={sleepwear ? `/collections/${sleepwear.slug}` : "/shop"}
            className="group relative block min-h-[380px] overflow-hidden bg-linen lg:min-h-[500px]"
          >
            <Photo
              src="/images/banner-sleep.jpg"
              alt="Slow mornings in linen bedding"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-wine/70 via-wine/20 to-transparent lg:bg-gradient-to-r lg:from-wine/65 lg:via-wine/15 lg:to-transparent" />
            <div className="relative flex h-full flex-col justify-end p-8 lg:justify-center lg:p-14">
              <p className="eyebrow text-cream/85">Sleepwear</p>
              <h2 className="mt-4 max-w-xs font-serif text-[clamp(2rem,3.4vw,3rem)] leading-[1] text-cream">
                For slower days.
              </h2>
              <span className="btn btn-outline-cream mt-7 self-start">Shop now</span>
            </div>
          </Link>

          <Link
            href={essentials ? `/collections/${essentials.slug}` : "/shop"}
            className="group relative block min-h-[380px] overflow-hidden bg-linen lg:min-h-[500px]"
          >
            <Photo
              src="/images/banner-knit.jpg"
              alt="Stack of folded neutral knitwear"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-wine/60 via-wine/15 to-transparent" />
            <div className="relative flex h-full flex-col justify-end p-8 lg:justify-center lg:p-10">
              <p className="eyebrow text-cream/85">Essentials</p>
              <h2 className="mt-4 max-w-[15rem] font-serif text-[clamp(2rem,3.2vw,2.8rem)] leading-[1] text-cream">
                Elevated comfort.
              </h2>
              <span className="btn btn-outline-cream mt-7 self-start">Shop now</span>
            </div>
          </Link>
        </div>
      </section>

      {/* Featured collection */}
      {featured.length > 0 ? (
        <FeaturedCollection products={featured} />
      ) : (
        <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-5 lg:px-10 lg:py-20">
          <p className="eyebrow text-muted">Featured collection</p>
          <div className="mt-9 border border-dashed border-line p-12 text-center">
            <p className="font-serif text-2xl">The collection is being prepared.</p>
            <p className="mt-2 text-sm text-muted">
              New pieces will appear here as soon as they are published from the studio.
            </p>
            <Link href="/admin" className="btn btn-outline-ink mt-6">
              Open studio admin
            </Link>
          </div>
        </section>
      )}

      {/* New in */}
      {newIn.length > 0 && (
        <section className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-5 lg:px-10">
          <div className="flex items-end justify-between gap-4 border-t border-line pt-12">
            <div>
              <p className="eyebrow text-muted">Just arrived</p>
              <h2 className="mt-3 font-serif text-3xl lg:text-4xl">New in the wardrobe</h2>
            </div>
            <Link
              href="/shop?sort=newest"
              className="group inline-flex items-center gap-2 text-[10px] tracking-[0.22em] text-ink/70 uppercase transition hover:text-wine"
            >
              Shop new in
              <ArrowRightIcon className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
            </Link>
          </div>
          <div className="mt-9 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
            {newIn.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Promise */}
      <section className="border-y border-line bg-linen/70">
        <div className="mx-auto grid max-w-[1440px] divide-y divide-line/80 px-6 sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:px-10">
          {[
            { title: "Complimentary delivery", copy: "On every order over QAR 300 across Qatar." },
            { title: "Made to last", copy: "Natural fibres, small batches, quiet construction." },
            { title: "Easy exchanges", copy: "Fourteen days to change your mind, no questions." },
          ].map((item) => (
            <div key={item.title} className="px-2 py-8 text-center sm:px-8 lg:py-10">
              <p className="eyebrow text-wine">{item.title}</p>
              <p className="mt-3 text-sm leading-relaxed text-ink/65">{item.copy}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Quote */}
      <section className="mx-auto max-w-3xl px-6 py-16 text-center lg:py-24">
        <p className="eyebrow text-muted">Our promise</p>
        <p className="mt-6 font-serif text-[clamp(1.6rem,3vw,2.4rem)] leading-[1.25] text-ink/90">
          “We make fewer things, more carefully — pieces that belong to your everyday long
          after the season has passed.”
        </p>
        <Link
          href="/about"
          className="mt-8 inline-flex items-center gap-2 text-[10px] tracking-[0.24em] text-wine uppercase"
        >
          Read our story
          <ArrowRightIcon className="h-3.5 w-3.5" />
        </Link>
      </section>
    </div>
  );
}
