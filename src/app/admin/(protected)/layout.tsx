import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/admin-nav";
import { logoutAction } from "@/lib/actions/auth";
import { isAdmin } from "@/lib/auth";
import { isDatabaseConfigured } from "@/db";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  if (!(await isAdmin())) redirect("/admin/login");

  return (
    <div dir="rtl" className="min-h-screen bg-[#f4eee4] text-ink">
      <div className="lg:grid lg:grid-cols-[250px_1fr]">
        <aside className="sticky top-0 hidden h-screen flex-col bg-wine px-5 py-8 lg:flex">
          <Link href="/admin" className="block">
            <span className="font-serif text-[34px] leading-none tracking-[0.16em] text-cream">
              NOV
            </span>
            <span className="mt-2 block text-[9px] tracking-[0.28em] text-cream/45 uppercase">
              Studio admin
            </span>
          </Link>

          <div className="mt-10 flex-1">
            <AdminNav />
          </div>

          <div className="space-y-3 border-t border-cream/15 pt-5">
            <Link
              href="/"
              target="_blank"
              className="block text-xs text-cream/65 transition hover:text-cream"
            >
              عرض المتجر ↗
            </Link>
            <form action={logoutAction}>
              <button type="submit" className="text-xs text-cream/65 transition hover:text-cream">
                تسجيل الخروج
              </button>
            </form>
          </div>
        </aside>

        <div className="min-w-0">
          <header className="sticky top-0 z-30 border-b border-[#e2d8ca] bg-[#f8f3ea]/95 backdrop-blur">
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-8">
              <div className="flex items-center gap-3 lg:hidden">
                <Link href="/admin" className="font-serif text-2xl tracking-[0.16em] text-wine">
                  NOV
                </Link>
                <span className="text-[9px] tracking-[0.2em] text-muted uppercase">admin</span>
              </div>
              <div className="hidden lg:block">
                <p className="text-[11px] tracking-[0.18em] text-muted uppercase">
                  NOV Studio · Doha
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href="/admin/products/new"
                  className="bg-wine px-3.5 py-2 text-[11px] tracking-[0.08em] text-cream transition hover:bg-wine-deep"
                >
                  + إضافة منتج
                </Link>
                <Link
                  href="/"
                  target="_blank"
                  className="border border-[#d8cbbc] px-3.5 py-2 text-[11px] text-ink/70 transition hover:border-wine"
                >
                  المتجر ↗
                </Link>
                <form action={logoutAction} className="lg:hidden">
                  <button type="submit" className="px-2 py-2 text-[11px] text-[#8a3b2c]">
                    خروج
                  </button>
                </form>
              </div>
            </div>
            <div className="px-4 pb-3 lg:hidden">
              <AdminNav variant="bar" />
            </div>
          </header>

          {!isDatabaseConfigured && (
            <div className="border-b border-[#e3d3b8] bg-[#fbf3e4] px-4 py-2.5 text-center text-[11px] text-[#7a5320] lg:px-8">
              <span className="font-medium">Option A · PostgreSQL غير مربوط بعد.</span>{" "}
              الواجهة تعمل بالكامل، لكن الطلبات والتعديلات تُحفظ في الذاكرة فقط.
              أضف <span dir="ltr" className="font-medium">DATABASE_URL</span> —{" "}
              <Link href="/admin/setup" className="underline underline-offset-2">
                خطوات الربط
              </Link>.
            </div>
          )}

          <main className="px-4 py-6 lg:px-8 lg:py-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
