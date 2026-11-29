import Link from "next/link";
import { sql } from "drizzle-orm";
import { db, databaseEnvVar, databaseSummary, isDatabaseConfigured } from "@/db";
import { getAdminStats } from "@/lib/queries";
import { formatQar } from "@/lib/format";

export const dynamic = "force-dynamic";

const ENV_VARS = [
  "DATABASE_URL",
  "POSTGRES_URL",
  "POSTGRES_PRISMA_URL",
  "POSTGRES_URL_NON_POOLING",
  "PRISMA_DATABASE_URL",
];

export default async function SetupPage() {
  const connection = databaseSummary();
  let status: "connected" | "unreachable" | "not-configured" = "not-configured";
  let error: string | null = null;

  if (isDatabaseConfigured) {
    try {
      await db.execute(sql`select 1`);
      status = "connected";
    } catch (caught) {
      status = "unreachable";
      error = caught instanceof Error ? caught.message.slice(0, 240) : "connection failed";
    }
  }

  const stats = await getAdminStats();

  const tone =
    status === "connected"
      ? "border-[#cfdcc6] bg-[#eef4e9] text-[#3f5c33]"
      : status === "unreachable"
        ? "border-[#e6c2b7] bg-[#f9e7e2] text-[#8a3b2c]"
        : "border-[#e3d3b8] bg-[#fbf3e4] text-[#7a5320]";

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] tracking-[0.24em] text-muted uppercase">Option A</p>
        <h1 className="mt-2 font-serif text-3xl text-ink">قاعدة البيانات والاتصال</h1>
        <p className="mt-2 max-w-2xl text-sm text-ink/55">
          هذه نسخة Option A: متجر كامل + لوحة إدارة + PostgreSQL. تعمل الواجهة دائمًا، ويصبح الحفظ
          دائمًا بمجرد ربط قاعدة بيانات.
        </p>
      </div>

      <div className={`rounded border p-5 ${tone}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] tracking-[0.18em] uppercase opacity-80">حالة PostgreSQL</p>
            <p className="mt-1 font-serif text-2xl">
              {status === "connected"
                ? "متصلة — الحفظ دائم"
                : status === "unreachable"
                  ? "غير قابلة للوصول"
                  : "غير مربوطة بعد"}
            </p>
          </div>
          <Link href="/api/health" target="_blank" className="border border-current px-3 py-2 text-[11px]">
            فحص /api/health ↗
          </Link>
        </div>
        {status === "connected" && (
          <p className="mt-3 text-xs opacity-85">
            تم تنفيذ استعلام اختباري بنجاح · المتغير المستخدم:{" "}
            <span dir="ltr">{databaseEnvVar}</span>
          </p>
        )}
        {error && <p className="mt-3 text-xs opacity-90" dir="ltr">{error}</p>}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded border border-[#e2d8ca] bg-white p-5">
          <h2 className="font-serif text-lg text-ink">الاتصال الحالي</h2>
          {connection ? (
            <dl className="mt-3 space-y-2 text-xs text-ink/70">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">المتغير</dt>
                <dd dir="ltr">{connection.source}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">المضيف</dt>
                <dd dir="ltr">{connection.host}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">المنفذ</dt>
                <dd dir="ltr">{connection.port}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">قاعدة البيانات</dt>
                <dd dir="ltr">{connection.database}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">TLS</dt>
                <dd dir="ltr">{connection.ssl ? "enabled" : "off"}</dd>
              </div>
            </dl>
          ) : (
            <p className="mt-3 text-sm leading-relaxed text-ink/60">
              لم يُعثر على أي متغير اتصال. يبحث التطبيق بالترتيب عن:
            </p>
          )}
          <ul className="mt-3 space-y-1 text-[11px] text-ink/60" dir="ltr">
            {ENV_VARS.map((name) => (
              <li key={name} className={databaseEnvVar === name ? "text-wine" : ""}>
                {name} {databaseEnvVar === name ? "← active" : ""}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded border border-[#e2d8ca] bg-white p-5">
          <h2 className="font-serif text-lg text-ink">خطوات الربط (5 دقائق)</h2>
          <ol className="mt-3 space-y-3 text-xs leading-relaxed text-ink/70">
            <li>
              <span className="block text-ink">1 · أنشئ قاعدة PostgreSQL</span>
              من Vercel: <span dir="ltr">Storage → Create Database → Postgres</span> (أو Neon/Supabase).
            </li>
            <li>
              <span className="block text-ink">2 · اربطها بالمشروع</span>
              اختر المشروع في نافذة الإنشاء — ستُضاف المتغيرات تلقائيًا
              (<span dir="ltr">POSTGRES_URL</span> مدعوم مباشرة).
            </li>
            <li>
              <span className="block text-ink">3 · أنشئ الجداول مرة واحدة</span>
              نفّذ محليًا بعد نسخ رابط الاتصال:
              <code className="mt-1 block rounded bg-[#faf6ef] px-2 py-1 text-[11px]" dir="ltr">
                DATABASE_URL=&quot;postgresql://…&quot; npm run db:push
              </code>
            </li>
            <li>
              <span className="block text-ink">4 · أعد النشر</span>
              <span dir="ltr">Deployments → ⋯ → Redeploy</span> ثم افتح هذه الصفحة للتأكيد.
            </li>
          </ol>
          <p className="mt-4 rounded bg-[#faf6ef] px-3 py-2 text-[11px] text-ink/60">
            في وضع عدم الربط، يعمل المتجر كاملًا لكن الطلبات والتعديلات تُحفظ في الذاكرة وتُفقد عند
            إعادة تشغيل السيرفر.
          </p>
        </div>
      </div>

      <div className="rounded border border-[#e2d8ca] bg-white p-5">
        <h2 className="font-serif text-lg text-ink">بيانات المتجر الحالية</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 text-xs lg:grid-cols-4">
          {[
            { label: "المنتجات", value: `${stats.products}` },
            { label: "المخزون", value: `${stats.stock}` },
            { label: "الطلبات", value: `${stats.orders}` },
            { label: "المبيعات", value: formatQar(stats.revenue) },
          ].map((item) => (
            <div key={item.label} className="rounded border border-[#f0e9dd] bg-[#faf6ef] p-3">
              <p className="text-[10px] tracking-[0.14em] text-muted uppercase">{item.label}</p>
              <p className="mt-1 font-serif text-xl text-ink" dir="ltr">
                {item.value}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-muted">
          المصدر الحالي: {status === "connected" ? "PostgreSQL" : "بيانات العرض المدمجة"}.
        </p>
      </div>
    </div>
  );
}
