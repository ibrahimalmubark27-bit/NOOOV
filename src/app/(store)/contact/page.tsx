import Link from "next/link";

export const metadata = {
  title: "Contact — NOV",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-5 py-16 lg:px-10 lg:py-24">
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <p className="eyebrow text-muted">Contact</p>
          <h1 className="mt-4 font-serif text-4xl leading-tight lg:text-5xl">
            We would love to hear from you.
          </h1>
          <p className="mt-5 max-w-md text-sm leading-[1.9] text-ink/65">
            Client care answers within one working day, Sunday to Thursday. For exchanges, please
            include your order reference so we can help faster.
          </p>

          <div className="mt-10 space-y-5 text-sm">
            <div>
              <p className="eyebrow text-muted">Email</p>
              <a href="mailto:hello@nov.studio" className="mt-2 block text-ink underline underline-offset-4">
                hello@nov.studio
              </a>
            </div>
            <div>
              <p className="eyebrow text-muted">WhatsApp</p>
              <a href="tel:+97455551234" className="mt-2 block text-ink underline underline-offset-4">
                +974 5555 1234
              </a>
            </div>
            <div>
              <p className="eyebrow text-muted">Studio</p>
              <p className="mt-2 text-ink/70">Al Waab, Doha, Qatar · By appointment</p>
            </div>
            <div>
              <p className="eyebrow text-muted">Hours</p>
              <p className="mt-2 text-ink/70">Sunday – Thursday, 10:00 – 18:00 AST</p>
            </div>
          </div>
        </div>

        <div className="border border-line bg-linen/60 p-8 lg:p-10">
          <p className="eyebrow text-wine">Quick answers</p>
          <h2 className="mt-3 font-serif text-2xl">Before you write</h2>
          <ul className="mt-6 space-y-4 text-sm leading-relaxed text-ink/70">
            <li>
              <span className="block text-ink">Delivery</span>
              Complimentary over QAR 300, otherwise QAR 25 within Qatar.
            </li>
            <li>
              <span className="block text-ink">Exchanges</span>
              Fourteen days from delivery, unworn with tags.
            </li>
            <li>
              <span className="block text-ink">Gifting</span>
              Add a note at checkout and we will wrap it in linen.
            </li>
          </ul>
          <Link href="/faq" className="btn btn-outline-ink mt-8">
            Read the FAQ
          </Link>
        </div>
      </div>
    </div>
  );
}
