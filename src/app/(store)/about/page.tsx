import Link from "next/link";
import { Photo } from "@/components/photo";

export const metadata = {
  title: "Our story — NOV",
  description:
    "NOV is a quiet wardrobe of elevated essentials, designed in Doha and made in small batches.",
};

export default function AboutPage() {
  return (
    <div>
      <section className="relative h-[52vh] min-h-[380px] w-full overflow-hidden">
        <Photo
          src="/images/banner-sleep.jpg"
          alt="A calm cream bedroom with linen bedding"
          loading="eager"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-wine/60 via-wine/20 to-transparent" />
        <div className="relative mx-auto flex h-full max-w-[1440px] flex-col justify-center px-6 lg:px-16">
          <p className="eyebrow text-cream/85">Our story</p>
          <h1 className="mt-5 max-w-xl font-serif text-[clamp(2.6rem,5vw,4.2rem)] leading-[0.98] text-cream">
            Made to be yours.
          </h1>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-16 lg:px-10 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <div>
            <p className="eyebrow text-muted">Since 2021 · Doha</p>
            <h2 className="mt-4 font-serif text-3xl leading-tight lg:text-4xl">
              Fewer pieces. Better made. Worn often.
            </h2>
          </div>
          <div className="space-y-5 text-sm leading-[1.9] text-ink/70">
            <p>
              NOV began with a simple frustration: the comfortable things we reached for were
              never the things we felt good in. So we started making both — heavyweight hoodies
              that hold their shape, sleepwear soft enough for slow Sundays, and quiet accessories
              that finish a look without asking for attention.
            </p>
            <p>
              We work in small batches with family-run mills in Portugal and Italy. Every fabric
              is chosen for how it will feel after fifty washes, not fifty days. Nothing is
              designed to be replaced next season.
            </p>
            <p>
              The palette stays warm — cream, oatmeal, sand, and a deep oxblood we keep returning
              to. The result is a wardrobe that layers into itself, morning or evening, and belongs
              to you alone.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-linen/70">
        <div className="mx-auto grid max-w-[1440px] gap-8 px-5 py-14 sm:grid-cols-3 lg:px-10">
          {[
            { title: "Natural fibres", copy: "Organic cotton, French linen and merino, sourced with care." },
            { title: "Small batches", copy: "Produced in limited runs so nothing is wasted or overstocked." },
            { title: "Quiet design", copy: "No loud logos. Just considered cuts and a warm, tonal palette." },
          ].map((item) => (
            <div key={item.title}>
              <p className="eyebrow text-wine">{item.title}</p>
              <p className="mt-3 text-sm leading-relaxed text-ink/65">{item.copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-16 text-center lg:px-10 lg:py-24">
        <p className="eyebrow text-muted">Explore the collection</p>
        <h2 className="mt-4 font-serif text-3xl lg:text-4xl">Comfort for every you.</h2>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/shop" className="btn btn-wine">Shop all pieces</Link>
          <Link href="/collections" className="btn btn-outline-ink">Browse collections</Link>
        </div>
      </section>
    </div>
  );
}
