"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "لوحة التحكم" },
  { href: "/admin/products", label: "المنتجات" },
  { href: "/admin/categories", label: "التصنيفات" },
  { href: "/admin/orders", label: "الطلبات" },
  { href: "/admin/subscribers", label: "المشتركون" },
  { href: "/admin/setup", label: "قاعدة البيانات" },
];

export function AdminNav({ variant = "sidebar" }: { variant?: "sidebar" | "bar" }) {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  if (variant === "bar") {
    return (
      <nav className="no-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs transition ${
              isActive(link.href)
                ? "bg-wine text-cream"
                : "bg-white/70 text-ink/70 hover:bg-white"
            }`}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    );
  }

  return (
    <nav className="flex flex-col gap-1">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={`flex items-center justify-between rounded px-3 py-2.5 text-sm transition ${
            isActive(link.href)
              ? "bg-cream/15 text-cream"
              : "text-cream/65 hover:bg-cream/10 hover:text-cream"
          }`}
        >
          <span>{link.label}</span>
          {isActive(link.href) && <span className="h-1 w-1 rounded-full bg-cream" />}
        </Link>
      ))}
    </nav>
  );
}
