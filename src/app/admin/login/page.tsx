import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/login-form";
import { isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "NOV Studio — Admin",
};

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect("/admin");

  const showDemoHint = !process.env.ADMIN_PASSWORD;

  return (
    <div dir="rtl" className="flex min-h-screen items-center justify-center bg-[#f4eee4] px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center">
          <Link href="/" className="font-serif text-4xl tracking-[0.18em] text-wine">
            NOV
          </Link>
          <p className="mt-2 text-[10px] tracking-[0.28em] text-muted uppercase">Studio admin</p>
        </div>

        <div className="mt-8 border border-[#e2d8ca] bg-white p-7 shadow-[0_24px_60px_-30px_rgba(61,26,32,0.35)]">
          <h1 className="font-serif text-2xl text-ink">مرحبًا بعودتك</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink/55">
            سجّل الدخول لإدارة المنتجات والتصنيفات والطلبات في متجر NOV.
          </p>
          <div className="mt-6">
            <LoginForm />
          </div>
          {showDemoHint && (
            <p className="mt-5 border-t border-[#eee6da] pt-4 text-center text-[11px] leading-relaxed text-muted">
              كلمة المرور التجريبية: <span className="text-wine">nov2026</span>
              <br />
              يمكن تغييرها عبر متغير البيئة <span dir="ltr">ADMIN_PASSWORD</span>.
            </p>
          )}
        </div>

        <div className="mt-6 text-center">
          <Link href="/" className="text-[11px] tracking-[0.18em] text-muted uppercase hover:text-wine">
            ← العودة إلى المتجر
          </Link>
        </div>
      </div>
    </div>
  );
}
