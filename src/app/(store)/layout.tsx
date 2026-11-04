import type { ReactNode } from "react";
import { CartProvider } from "@/components/cart-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { listCategories } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: ReactNode }) {
  let categories: { slug: string; name: string }[] = [];
  try {
    categories = (await listCategories()).map((category) => ({
      slug: category.slug,
      name: category.name,
    }));
  } catch {
    categories = [];
  }

  return (
    <CartProvider>
      <div className="flex min-h-screen flex-col">
        <SiteHeader categories={categories} />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </div>
    </CartProvider>
  );
}
