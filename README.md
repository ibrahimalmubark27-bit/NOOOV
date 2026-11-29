# NOV — Made to be yours.

متجر أزياء كامل (Storefront + لوحة إدارة) بهوية بصرية هادئة: كريمي، بيج، وعنابي غامق.
مبني بـ **Next.js 16 (App Router)** و **PostgreSQL** عبر **Drizzle ORM**، وجاهز للنشر على Vercel أو أي منصة تدعم Node.js.

> ## هذا المستودع = **Option A** — متجر كامل + لوحة إدارة + PostgreSQL (حفظ دائم)
>
> | | Option A (هذا المستودع) |
> | --- | --- |
> | الواجهة | متجر كامل + لوحة إدارة `/admin` |
> | قاعدة البيانات | PostgreSQL عبر Drizzle ORM |
> | متغيرات البيئة | اختيارية — يعمل بدونها في وضع عرض، ويحفظ دائمًا عند إضافة `DATABASE_URL` |
> | رفع الصور من اللوحة | نعم (تُخزَّن في قاعدة البيانات) |
> | الأفضل لـ | متجر حقيقي يستقبل طلبات ويحفظ المنتجات |
>
> ```bash
> git clone https://github.com/ibrahimalmubark27-bit/NOOOV.git
> cd NOOOV
> npm install
> cp .env.example .env      # أضف DATABASE_URL (أو POSTGRES_URL) للحفظ الدائم
> npm run dev
> ```
>
> **كيف تتأكد أن هذه نسخة Option A؟**
> افتح `/api/health` — يجب أن ترى `"option": "A"` مع `"database": "connected"` بعد ربط القاعدة.
> ولوحة الإدارة فيها صفحة **قاعدة البيانات** (`/admin/setup`) تعرض حالة الاتصال وخطوات الربط.
>
> **تأكيد أن PostgreSQL يعمل في 3 خطوات:** أنشئ Postgres من
> `Vercel → Storage → Create Database` واربطه بالمشروع (يُضاف `POSTGRES_URL` تلقائيًا)،
> ثم نفّذ مرة واحدة `DATABASE_URL="…" npm run db:push` وأعد النشر.

<p>
  <img src="public/images/hero.jpg" alt="NOV storefront hero" width="49%">
  <img src="public/images/banner-knit.jpg" alt="NOV knitwear" width="49%">
</p>

---

## المحتويات

- [المميزات](#المميزات)
- [التقنيات](#التقنيات)
- [التشغيل المحلي](#التشغيل-المحلي)
- [متغيرات البيئة](#متغيرات-البيئة)
- [لوحة الإدارة](#لوحة-الإدارة)
- [قاعدة البيانات](#قاعدة-البيانات)
- [هيكل المشروع](#هيكل-المشروع)
- [النشر](#النشر)
- [الرفع على GitHub](#الرفع-على-github)
- [ملاحظات أمنية](#ملاحظات-أمنية)

---

## المميزات

**المتجر**

- صفحة رئيسية مطابقة للهوية: هيرو، شريط تصنيفات، بانرين تحريريين، مجموعة مميزة بنقاط ألوان، قسم «New in»، تذييل بنشرة بريدية.
- صفحات: `/shop` (بحث + فلترة + ترتيب)، `/collections` و `/collections/[slug]`، `/product/[slug]`، `/about`، `/faq`، `/contact`.
- سلة شراء تعمل فعليًا (تُحفظ في `localStorage`) مع إضافة سريعة من بطاقة المنتج.
- إتمام طلب (Checkout) يسجّل الطلب وقطع الطلب في PostgreSQL، ويصدر رقم مرجعي وصفحة تأكيد `/order/[reference]`.
- اشتراك النشرة البريدية يُحفظ في قاعدة البيانات.
- صور محلية في `public/images` (لا اعتماد على خدمات خارجية).

**لوحة الإدارة `/admin`**

- تسجيل دخول بكلمة مرور + كوكي جلسة موقّع (HMAC).
- لوحة تحكم: عدد المنتجات، المخزون، قيمة المخزون، الطلبات، المبيعات، المشتركين، تنبيه المخزون المنخفض.
- **إضافة/تعديل منتجات** مع رفع صورة من الجهاز (تُخزَّن في قاعدة البيانات وتُخدم عبر `/api/media/[id]`).
- إدارة التصنيفات (إضافة/تعديل/حذف مع صور وترتيب).
- إدارة الطلبات وتغيير حالتها (جديد → مؤكد → تم الشحن → تم التوصيل / ملغي).
- إدارة المشتركين في النشرة.
- حذف/نشر/إخفاء/تمييز المنتجات بنقرة واحدة.

---

## التقنيات

| الطبقة | التقنية |
| --- | --- |
| الإطار | Next.js 16 (App Router, Server Actions, Turbopack) |
| اللغة | TypeScript (strict) |
| التنسيق | Tailwind CSS v4 |
| قاعدة البيانات | PostgreSQL |
| ORM | Drizzle ORM + drizzle-kit |
| الخطوط | Cormorant Garamond + Jost (Google Fonts) |

---

## التشغيل المحلي

**المتطلبات:** Node.js 20+، PostgreSQL 14+ يعمل محليًا.

```bash
# 1) استنساخ المشروع
git clone https://github.com/<USERNAME>/<REPO>.git
cd <REPO>

# 2) تثبيت الاعتماديات
npm install

# 3) إعداد متغيرات البيئة
cp .env.example .env
# ثم عدّل DATABASE_URL و ADMIN_PASSWORD و ADMIN_SESSION_SECRET

# 4) إنشاء الجداول في قاعدة البيانات
npx drizzle-kit push --config drizzle.config.json

# 5) التشغيل
npm run dev
```

افتح:

- المتجر: <http://localhost:3000>
- لوحة الإدارة: <http://localhost:3000/admin>
- حالة قاعدة البيانات: <http://localhost:3000/admin/setup>
- فحص الصحة (يُظهر `"option": "A"`): <http://localhost:3000/api/health>

> عند أول زيارة تُزرع بيانات تجريبية (٦ تصنيفات، ٨ منتجات، طلبان، مشتركون) لمرة واحدة فقط،
> وتُعلَّم العملية في جدول `settings` بمفتاح `seed:v1`، فلا تعود البيانات بعد حذفها من اللوحة.

### الأوامر المتاحة

```bash
npm run dev        # تشغيل التطوير
npm run build      # بناء الإنتاج
npm run start      # تشغيل بناء الإنتاج
npm run lint       # ESLint
npm run typecheck  # فحص TypeScript

npx drizzle-kit push --config drizzle.config.json   # مزامنة المخطط مع قاعدة البيانات

node scripts/check-imports.js   # فحص المسارات وحالة الأحرف وملفات public
```

---

## متغيرات البيئة

انسخ `.env.example` إلى `.env`. لا ترفع `.env` إلى Git أبدًا (مضاف في `.gitignore`).

**كل المتغيرات اختيارية.** لا يحتاج المشروع أي متغير بيئة لكي يُبنى أو يعمل:
بدون `DATABASE_URL` يعمل الموقع في **وضع العرض المدمج** (كتالوج كامل في الذاكرة).

| المتغير | إلزامي | الوصف |
| --- | --- | --- |
| `DATABASE_URL` | ❌ اختياري | رابط اتصال PostgreSQL للحفظ الدائم (Neon: `postgresql://user:pass@host/db?sslmode=require`). بدونها: وضع العرض |
| `POSTGRES_URL` وأخواتها | ❌ اختياري | تُقرأ تلقائيًا كبديل عند ربط Postgres من Vercel: `POSTGRES_URL`, `POSTGRES_PRISMA_URL`, `POSTGRES_URL_NON_POOLING`, `PRISMA_DATABASE_URL` |
| `ADMIN_PASSWORD` | ❌ اختياري | كلمة مرور لوحة الإدارة. افتراضيًا `nov2026` عند عدم ضبطه |
| `ADMIN_SESSION_SECRET` | ❌ اختياري | مفتاح توقيع كوكي الجلسة. أنشئه بـ `openssl rand -hex 32` |

### وضع العرض بدون قاعدة بيانات

`src/lib/demo-store.ts` يحتوي الكتالوج الكامل (٦ تصنيفات، ٨ منتجات، طلبات ومشتركون).
عند غياب `DATABASE_URL` — أو تعذّر الوصول إلى القاعدة — يقرأ الموقع منه تلقائيًا:

- كل صفحات المتجر تعمل (الرئيسية، المتجر، المنتج، السلة، إتمام الطلب، التأكيد).
- لوحة الإدارة تعمل بالكامل، والتعديلات تُحفظ في ذاكرة العملية مع تنبيه واضح أعلى اللوحة.
- `/api/health` يُرجع دائمًا **200** مع `{"ok": true, "mode": "demo"}` أو `"mode": "database"`.
- رفع الصور يحتاج قاعدة بيانات؛ في وضع العرض استخدم مسارًا مثل `/images/hero.jpg`.

للانتقال إلى الحفظ الدائم: أضف `DATABASE_URL` ثم `npx drizzle-kit push --config drizzle.config.json`.

---

## لوحة الإدارة

1. افتح `/admin` — ستُحوَّل إلى `/admin/login`.
2. كلمة المرور الافتراضية للتجربة: **`nov2026`** (تظهر على الشاشة فقط إذا لم تضبط `ADMIN_PASSWORD`).
3. بعد الدخول: `لوحة التحكم` · `المنتجات` · `التصنيفات` · `الطلبات` · `المشتركون`.

**إضافة منتج:** `/admin/products/new` → الاسم، السعر، التصنيف، المخزون، الوصف، التفاصيل، الصورة (رفع أو رابط)،
ثم «إضافة المنتج». يظهر فورًا في المتجر إذا كان مفعّلًا كـ «منشور»، ويمكن تمييزه ليظهر في «Featured collection».

---

## قاعدة البيانات

المخطط في `src/db/schema.ts`:

| الجدول | الغرض |
| --- | --- |
| `categories` | التصنيفات (slug، الاسم، الوصف، الصورة، الترتيب) |
| `products` | المنتجات (السعر، المخزون، الصورة، مفعّل/مميز، تواريخ) |
| `orders` | الطلبات (بيانات العميل، المجاميع، الحالة، المرجع) |
| `order_items` | قطع كل طلب |
| `subscribers` | قائمة النشرة البريدية |
| `media` | الصور المرفوعة من اللوحة (Base64 داخل القاعدة) |
| `settings` | إعدادات داخلية (علامة زرع البيانات) |

تعديل المخطط: عدّل `src/db/schema.ts` ثم:

```bash
npx drizzle-kit push --config drizzle.config.json
```

---

## هيكل المشروع

```
src/
├── app/
│   ├── (store)/                 # واجهة المتجر (Layout + صفحات)
│   │   ├── page.tsx             # الصفحة الرئيسية
│   │   ├── shop/                # المتجر + بحث/فلترة
│   │   ├── collections/         # التصنيفات
│   │   ├── product/[slug]/      # صفحة المنتج
│   │   ├── cart/  checkout/     # السلة وإتمام الطلب
│   │   ├── order/[reference]/   # تأكيد الطلب
│   │   └── about/ faq/ contact/
│   ├── admin/
│   │   ├── login/               # تسجيل الدخول
│   │   └── (protected)/         # لوحة الإدارة المحمية
│   └── api/
│       ├── health/              # فحص الصحة
│       ├── orders/              # إنشاء طلب
│       ├── upload/              # رفع الصور (محمي)
│       └── media/[id]/          # خدمة الصور
├── components/                  # مكونات المتجر واللوحة
├── db/                          # الاتصال، المخطط، البيانات الأولية
└── lib/                         # الاستعلامات، الأكشنز، الأدوات
public/images/                   # صور المتجر
```

---

## النشر

### Vercel + قاعدة بيانات مُدارة (Neon / Supabase / Railway)

1. أنشئ قاعدة PostgreSQL واحصل على `DATABASE_URL`.
2. ارفع المستودع إلى GitHub ثم استورده في Vercel.
3. أضف متغيرات البيئة في Vercel: `DATABASE_URL`، `ADMIN_PASSWORD`، `ADMIN_SESSION_SECRET`.
4. أنشئ الجداول مرة واحدة من جهازك مع رابط قاعدة الإنتاج:
   ```bash
   DATABASE_URL="postgresql://..." npx drizzle-kit push --config drizzle.config.json
   ```
5. أعد النشر (Deploy). تأكد من نجاح `https://your-app.vercel.app/api/health`.

> ملاحظة: `drizzle.config.json` يحتوي على رابط قاعدة التطوير المحلي للراحة فقط.
> قبل النشر على قاعدة بعيدة، حدّث الرابط فيه أو استخدم متغير `DATABASE_URL` كما في الخطوة ٤.

### استضافة Node.js تقليدية

```bash
npm ci
npm run build
npm run start      # المنفذ الافتراضي 3000
```

### إصلاح أخطاء بناء Vercel

المشروع مُهيّأ لتفادي أشهر أخطاء البناء على Vercel (بيئة Linux حساسة لحالة الأحرف):

| الخطأ | السبب | الحل المطبَّق |
| --- | --- | --- |
| `Module not found: Can't resolve 'pg-native'` | حزمة `pg` تحاول تحميل الربط الأصلي الاختياري `pg-native` غير المثبّت | `serverExternalPackages: ["pg", "pg-native", …]` في `next.config.ts` |
| `Module not found: Can't resolve '@/…'` | اختلاف حالة أحرف بين `import` واسم الملف (يعمل على macOS/Windows ويفشل على Linux) | فحص `scripts/check-imports.js` يعمل تلقائيًا قبل البناء عبر `vercel.json` وCI |
| `Module not found` لمكوّن موجود | جذر تتبع الوحدات غير مثبّت (monorepo/lockfile أعلى المجلد) | `outputFileTracingRoot` + `turbopack.root` في `next.config.ts` |
| فشل البناء أو `Collecting page data` بسبب `DATABASE_URL` | رمي استثناء عند تحميل وحدة قاعدة البيانات أثناء البناء | `src/db/index.ts` لا يرمي إطلاقًا؛ **البناء ينجح بلا أي متغيرات**، و`/api/health` يُرجع `200` دائمًا مع `mode: "demo"` |
| فشل `/api/health` في فحص النشر | إرجاع `503` عند غياب القاعدة | المسار صار يكتفي بإبلاغ الوضع مع `200 ok: true` |
| `Cannot find module './…/page'` بعد إعادة تسمية ملف | بقاء ملفات قديمة في كاش البناء | احذف كاش البناء من Vercel: *Deployments → ⋯ → Redeploy* مع إلغاء **Use existing Build Cache** |

**فحص المسارات محليًا قبل الرفع:**

```bash
node scripts/check-imports.js
```

يفحص السكربت:

- كل `import` / `export from` / `import()` / `require()` داخلي (بما فيها alias `@/`).
- مطابقة حالة الأحرف لكل مقطع مسار مع أسماء المجلدات والملفات الحقيقية.
- أن كل مرجع لملف في `public/` (مثل `/images/hero.jpg`) موجود وبالحالة الصحيحة.
- عدم وجود ملفين في نفس المجلد يتشابهان باستثناء حالة الأحرف (يكسر نسخ المستودع على macOS/Windows).

مثال على مخرجات الفحص عند وجود خطأ:

```
❌ 1 problem(s):
- [CASE MISMATCH] src/app/(store)/cart/page.tsx → "@/components/photo" (real: src/components/Photo.tsx)
```

**طريقة الإصلاح على macOS/Windows:** أعد تسمية الملف باستخدام `git mv` (وليس إعادة التسمية من مدير الملفات) حتى تُسجَّل الحالة الجديدة في Git:

```bash
git mv src/components/Photo.tsx src/components/photo.tsx
git commit -m "fix: match import casing for photo component"
```

**متطلبات بيئة Vercel:** لا شيء إلزامي — يمكنك النشر مباشرة بدون أي متغير، وسيعمل الموقع
في وضع العرض. عند الرغبة في الحفظ الدائم أضف `DATABASE_URL` (واختياريًا `ADMIN_PASSWORD`
و`ADMIN_SESSION_SECRET`) في *Settings → Environment Variables* لكل من Production وPreview.

**التحقق من البناء بلا متغيرات قبل الرفع:**

```bash
mv .env /tmp/nov.env.bak 2>/dev/null   # محاكاة بيئة Vercel
npm run build                          # يجب أن ينجح
npx next start -p 3100                 # ثم: curl /api/health → 200 mode=demo
mv /tmp/nov.env.bak .env 2>/dev/null   # إعادة ملفك المحلي
```

---

## الرفع على GitHub

المشروع جاهز: `.gitignore` يمنع رفع `node_modules` و`.next` و`.env`، و`.env.example` يوثّق المتغيرات،
و`.github/workflows/ci.yml` يشغّل فحص المسارات وحالة الأحرف والبناء تلقائيًا على كل push،
و`vercel.json` يشغّل نفس الفحص قبل بناء Vercel.

```bash
# داخل مجلد المشروع
git init
git add .
git commit -m "feat: NOV storefront + studio admin"

# أنشئ مستودعًا فارغًا على GitHub ثم:
git branch -M main
git remote add origin https://github.com/<USERNAME>/<REPO>.git
git push -u origin main
```

تحقق قبل الرفع أن `.env` غير متعقّب:

```bash
git ls-files | grep -x ".env"    # يجب ألا يُطبع أي شيء
```

---

## ملاحظات أمنية

- لا ترفع `.env` ولا أي مفاتيح؛ استخدم متغيرات بيئة المنصة.
- غيّر `ADMIN_PASSWORD` و`ADMIN_SESSION_SECRET` في الإنتاج.
- `/admin/*` محمي على مستوى الـ Layout، و`/api/upload` يتحقق من الجلسة قبل القبول.
- رفع الصور محدود بـ 4MB وللصور فقط.
- الطلبات تُسعّر من جهة الخادم (`src/lib/orders.ts`) وليس من بيانات المتصفح.
- `drizzle.config.json` يحتوي رابط تطوير محلي فقط — لا أسرار إنتاج فيه.

---

<p align="center"><strong>NOV</strong> · Made to be yours.</p>
