import Link from "next/link";
import { NewsletterForm } from "./newsletter-form";
import {
  InstagramIcon,
  PinterestIcon,
  TikTokIcon,
  YouTubeIcon,
} from "./icons";

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-wine text-cream/70">
      <div className="mx-auto max-w-[1440px] px-5 py-14 lg:px-10 lg:py-16">
        <div className="grid items-start gap-10 lg:grid-cols-[1fr_auto_1fr]">
          <Link href="/" className="font-serif text-[42px] leading-none tracking-[0.14em] text-cream">
            NOV
          </Link>

          <nav className="flex flex-wrap items-center gap-x-9 gap-y-4 lg:justify-center">
            {[
              { href: "/shop", label: "Shop" },
              { href: "/about", label: "About" },
              { href: "/contact", label: "Contact" },
              { href: "/faq", label: "FAQ" },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="nav-link text-cream/75 transition hover:text-cream"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="lg:justify-self-end">
            <NewsletterForm />
          </div>
        </div>

        <div className="mt-12 border-t border-cream/20 pt-6">
          <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
            <p className="eyebrow text-cream/70">Made to be yours.</p>
            <div className="flex items-center gap-5 text-cream/70">
              <a href="https://instagram.com" aria-label="Instagram" className="transition hover:text-cream">
                <InstagramIcon className="h-[18px] w-[18px]" />
              </a>
              <a href="https://tiktok.com" aria-label="TikTok" className="transition hover:text-cream">
                <TikTokIcon className="h-[18px] w-[18px]" />
              </a>
              <a href="https://pinterest.com" aria-label="Pinterest" className="transition hover:text-cream">
                <PinterestIcon className="h-[18px] w-[18px]" />
              </a>
              <a href="https://youtube.com" aria-label="YouTube" className="transition hover:text-cream">
                <YouTubeIcon className="h-[18px] w-[18px]" />
              </a>
            </div>
          </div>
          <div className="mt-6 flex flex-col justify-between gap-2 text-[10px] tracking-[0.16em] text-cream/40 uppercase sm:flex-row">
            <p>© {new Date().getFullYear()} NOV Studio · Doha, Qatar</p>
            <div className="flex items-center gap-5">
              <Link href="/admin" className="transition hover:text-cream/80">
                Studio admin
              </Link>
              <span>Complimentary delivery over QAR 300</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
