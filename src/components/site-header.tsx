"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "./cart-provider";
import {
  BagIcon,
  CloseIcon,
  MenuIcon,
  SearchIcon,
  UserIcon,
} from "./icons";

type NavCategory = { slug: string; name: string };

export function SiteHeader({ categories }: { categories: NavCategory[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const { count, ready } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [term, setTerm] = useState("");

  function closeOverlays() {
    setMenuOpen(false);
    setSearchOpen(false);
  }

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = term.trim();
    setSearchOpen(false);
    router.push(query ? `/shop?q=${encodeURIComponent(query)}` : "/shop");
  }

  return (
    <>
      <div className="bg-wine px-4 py-2.5 text-center text-[9px] tracking-[0.34em] text-cream/85 uppercase">
        Made to be yours.
      </div>
      <header className="sticky top-0 z-40 border-b border-line/70 bg-cream/95 backdrop-blur">
        <div className="mx-auto max-w-[1440px] px-5 lg:px-10">
          <div className="grid h-[64px] grid-cols-[1fr_auto_1fr] items-center lg:h-[84px]">
            <div className="flex items-center gap-7">
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Open menu"
                className="text-ink transition hover:text-wine lg:hidden"
              >
                <MenuIcon className="h-5 w-5" />
              </button>
              <nav className="hidden items-center gap-7 lg:flex">
                <Link
                  href="/shop"
                  className={`nav-link ${pathname.startsWith("/shop") || pathname.startsWith("/product") ? "text-wine" : "text-ink/80 hover:text-wine"}`}
                >
                  Shop
                </Link>
                <Link
                  href="/collections"
                  className={`nav-link ${pathname.startsWith("/collections") ? "text-wine" : "text-ink/80 hover:text-wine"}`}
                >
                  Collections
                </Link>
                <Link
                  href="/about"
                  className={`nav-link ${pathname === "/about" ? "text-wine" : "text-ink/80 hover:text-wine"}`}
                >
                  About
                </Link>
              </nav>
            </div>

            <Link href="/" aria-label="NOV home" className="justify-self-center">
              <span className="font-serif text-[34px] leading-none tracking-[0.16em] text-ink lg:text-[38px]">
                NOV
              </span>
            </Link>

            <div className="flex items-center justify-end gap-4 text-ink sm:gap-5">
              <button
                type="button"
                onClick={() => setSearchOpen((value) => !value)}
                aria-label="Search"
                className="transition hover:text-wine"
              >
                <SearchIcon className="h-[19px] w-[19px]" />
              </button>
              <Link href="/admin" aria-label="Studio admin" className="transition hover:text-wine">
                <UserIcon className="h-[19px] w-[19px]" />
              </Link>
              <Link href="/cart" aria-label="Shopping bag" className="relative transition hover:text-wine">
                <BagIcon className="h-[19px] w-[19px]" />
                <span className="absolute -top-2 -right-2 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-wine px-1 text-[9px] leading-none text-cream">
                  {ready ? count : 0}
                </span>
              </Link>
            </div>
          </div>

          {searchOpen && (
            <form onSubmit={submitSearch} className="border-t border-line/70 py-3">
              <div className="flex items-center gap-3">
                <SearchIcon className="h-4 w-4 text-muted" />
                <input
                  autoFocus
                  value={term}
                  onChange={(event) => setTerm(event.target.value)}
                  placeholder="Search hoodies, sleepwear, caps..."
                  className="w-full bg-transparent py-1 text-sm tracking-wide placeholder:text-muted/70 focus:outline-none"
                />
                <button type="submit" className="eyebrow text-wine">
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="text-muted hover:text-ink"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </div>
            </form>
          )}
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-ink/40"
          />
          <div
            onClick={closeOverlays}
            className="absolute inset-y-0 left-0 flex w-[85%] max-w-sm flex-col bg-cream px-6 py-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <span className="font-serif text-2xl tracking-[0.16em]">NOV</span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="text-ink"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-10 flex flex-col gap-6">
              <Link href="/shop" className="nav-link text-ink">
                Shop all
              </Link>
              {categories.slice(0, 6).map((category) => (
                <Link
                  key={category.slug}
                  href={`/collections/${category.slug}`}
                  className="nav-link text-muted"
                >
                  {category.name}
                </Link>
              ))}
              <Link href="/collections" className="nav-link text-ink">
                Collections
              </Link>
              <Link href="/about" className="nav-link text-ink">
                About
              </Link>
              <Link href="/admin" className="nav-link text-wine">
                Studio admin
              </Link>
            </nav>
            <div className="mt-auto border-t border-line pt-6">
              <p className="eyebrow text-muted">Doha, Qatar</p>
              <p className="mt-2 text-sm text-ink/70">hello@nov.studio</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
