import { sql } from "drizzle-orm";
import { db, isDatabaseConfigured } from "@/db";
import { categories, orders, orderItems, products, settings, subscribers } from "@/db/schema";

const SEED_MARKER = "seed:v1";

const categorySeed = [
  {
    slug: "hoodies",
    name: "Hoodies",
    description: "Heavyweight cotton, made for slow mornings.",
    imageUrl: "/images/cat-hoodies-close.jpg",
    sortOrder: 1,
  },
  {
    slug: "sleepwear",
    name: "Sleepwear",
    description: "Breathable cotton sets for softer nights.",
    imageUrl: "/images/cat-sleepwear.jpg",
    sortOrder: 2,
  },
  {
    slug: "caps",
    name: "Caps",
    description: "A quiet signature, finished by hand.",
    imageUrl: "/images/cat-caps.jpg",
    sortOrder: 3,
  },
  {
    slug: "bags",
    name: "Bags",
    description: "Everyday carriers in canvas and leather.",
    imageUrl: "/images/cat-bags.jpg",
    sortOrder: 4,
  },
  {
    slug: "accessories",
    name: "Accessories",
    description: "The small things that finish the story.",
    imageUrl: "/images/cat-accessories.jpg",
    sortOrder: 5,
  },
  {
    slug: "essentials",
    name: "Essentials",
    description: "Layers and linens for elevated comfort.",
    imageUrl: "/images/banner-knit.jpg",
    sortOrder: 6,
  },
];

type ProductSeed = {
  slug: string;
  name: string;
  category: string;
  price: number;
  compareAtPrice?: number;
  description: string;
  details: string;
  imageUrl: string;
  stock: number;
  featured: boolean;
  badge?: string;
};

const productSeed: ProductSeed[] = [
  {
    slug: "the-everyday-hoodie",
    name: "The Everyday Hoodie",
    category: "hoodies",
    price: 320,
    description:
      "Our signature hoodie, cut relaxed and brushed on the inside. A piece that softens with every wear — made to be part of your everyday.",
    details:
      "100% organic heavyweight cotton, 480gsm\nRelaxed unisex fit with dropped shoulder\nTonal woven label and flat drawcords\nGarment-washed in small batches\nMade in Portugal",
    imageUrl: "/images/product-hoodie.jpg",
    stock: 24,
    featured: true,
  },
  {
    slug: "classic-pajama-set",
    name: "Classic Pajama Set",
    category: "sleepwear",
    price: 290,
    description:
      "A softly tailored shirt and short set in woven cotton poplin. Light, breathable and quietly elegant for slower days at home.",
    details:
      "100% cotton poplin with a fine stripe\nRelaxed shirt with shell buttons\nElasticated short with drawcord\nOEKO-TEX certified fabric\nMachine wash cold",
    imageUrl: "/images/product-pajama.jpg",
    stock: 18,
    featured: true,
  },
  {
    slug: "signature-cap",
    name: "Signature Cap",
    category: "caps",
    price: 150,
    description:
      "A six-panel cap in deep oxblood wool with a curved brim. Finished with a brass adjuster and our quiet signature.",
    details:
      "100% brushed wool outer\nUnstructured six-panel crown\nBrass strap adjuster\nOne size, 56–60cm\nSpot clean only",
    imageUrl: "/images/cat-caps.jpg",
    stock: 36,
    featured: true,
  },
  {
    slug: "daily-tote-bag",
    name: "Daily Tote Bag",
    category: "bags",
    price: 220,
    description:
      "Cut from heavy cotton canvas with vegetable-tanned handles. Roomy enough for the day, simple enough for every day.",
    details:
      "18oz cotton canvas, unlined\nVegetable-tanned leather handles\nInterior slip pocket\n38 × 42 × 12 cm\nMade in Portugal",
    imageUrl: "/images/cat-bags.jpg",
    stock: 27,
    featured: true,
  },
  {
    slug: "silk-scrunchie",
    name: "Scrunchie",
    category: "accessories",
    price: 60,
    description:
      "An oversized scrunchie in cream mulberry silk. Gentle on hair, and the easiest way to finish a look.",
    details:
      "100% mulberry silk, 19 momme\nOversized 15cm diameter\nHand-finished seam\nComes in a linen pouch\nCold hand wash",
    imageUrl: "/images/cat-accessories.jpg",
    stock: 64,
    featured: true,
  },
  {
    slug: "cloud-soft-hoodie",
    name: "Cloud Soft Hoodie",
    category: "hoodies",
    price: 340,
    description:
      "Our lightest hoodie in brushed loopback cotton. An easy layer for mornings that begin slowly.",
    details:
      "Brushed organic loopback cotton, 380gsm\nSlightly cropped, boxy fit\nRibbed cuffs and hem\nTonal woven label\nMade in Portugal",
    imageUrl: "/images/cat-hoodies.jpg",
    stock: 14,
    featured: false,
  },
  {
    slug: "heirloom-knit-set",
    name: "Heirloom Knit Set",
    category: "essentials",
    price: 260,
    description:
      "A folded trio of knitted layers in cream, oatmeal and oxblood. The warmest corner of the collection.",
    details:
      "Merino wool blend\nSoft hand-feel, low pilling\nSold as a three-piece set\nHand wash cold, dry flat\nMade in Italy",
    imageUrl: "/images/banner-knit.jpg",
    stock: 9,
    featured: false,
  },
  {
    slug: "marina-linen-bedding",
    name: "Marina Linen Bedding",
    category: "essentials",
    price: 420,
    compareAtPrice: 480,
    description:
      "Stonewashed linen bedding that gets better with every wash. A quiet, textured base for the room you rest in.",
    details:
      "100% stonewashed French linen\nSet includes duvet cover and two shams\nHidden button closure\nPre-washed for softness\nWoven in Portugal",
    imageUrl: "/images/banner-sleep.jpg",
    stock: 11,
    featured: false,
    badge: "Limited",
  },
];

let seedPromise: Promise<void> | null = null;

async function seedData() {
  const [categoryCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(categories);

  if (!categoryCount || categoryCount.count === 0) {
    await db.insert(categories).values(categorySeed).onConflictDoNothing();
  }

  const [productCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(products);

  if (!productCount || productCount.count === 0) {
    const rows = await db.select().from(categories);
    const bySlug = new Map(rows.map((row) => [row.slug, row.id]));
    await db
      .insert(products)
      .values(
        productSeed.map((product) => ({
          slug: product.slug,
          name: product.name,
          categoryId: bySlug.get(product.category) ?? null,
          price: product.price,
          compareAtPrice: product.compareAtPrice ?? null,
          description: product.description,
          details: product.details,
          imageUrl: product.imageUrl,
          badge: product.badge ?? null,
          stock: product.stock,
          featured: product.featured,
          isActive: true,
        })),
      )
      .onConflictDoNothing();

    const inserted = await db
      .insert(orders)
      .values([
        {
          reference: "NOV-1042",
          customerName: "Layla Al-Mansoori",
          email: "layla@example.com",
          phone: "+974 5555 1234",
          city: "Doha",
          address: "Villa 12, Al Waab Street",
          note: "Gift wrap please.",
          subtotal: 610,
          deliveryFee: 0,
          total: 610,
          status: "shipped",
        },
        {
          reference: "NOV-1043",
          customerName: "Hessa Al-Kuwari",
          email: "hessa@example.com",
          phone: "+974 5566 9988",
          city: "Doha",
          address: "Apartment 8B, The Pearl",
          note: "",
          subtotal: 290,
          deliveryFee: 25,
          total: 315,
          status: "new",
        },
      ])
      .returning({ id: orders.id, reference: orders.reference });

    const productRows = await db.select().from(products);
    const byProductSlug = new Map(productRows.map((row) => [row.slug, row]));
    const firstOrder = inserted.find((order) => order.reference === "NOV-1042");
    const secondOrder = inserted.find((order) => order.reference === "NOV-1043");

    const items: {
      orderId: number;
      productId: number;
      name: string;
      price: number;
      quantity: number;
      imageUrl: string;
    }[] = [];
    const add = (
      orderId: number | undefined,
      slug: string,
      quantity: number,
    ) => {
      if (!orderId) return;
      const product = byProductSlug.get(slug);
      if (!product) return;
      items.push({
        orderId,
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity,
        imageUrl: product.imageUrl,
      });
    };

    add(firstOrder?.id, "the-everyday-hoodie", 1);
    add(firstOrder?.id, "classic-pajama-set", 1);
    add(secondOrder?.id, "signature-cap", 1);
    add(secondOrder?.id, "silk-scrunchie", 1);

    if (items.length > 0) {
      await db.insert(orderItems).values(items);
    }

    await db
      .insert(subscribers)
      .values([
        { email: "noor@example.com" },
        { email: "sara@example.com" },
        { email: "maryam@example.com" },
      ])
      .onConflictDoNothing();
  }
}

async function runSeed() {
  if (!isDatabaseConfigured) return;

  try {
    // Claim the marker first so concurrent requests cannot double-seed, and so
    // an intentionally emptied catalogue is never re-populated.
    const [claimed] = await db
      .insert(settings)
      .values({ key: SEED_MARKER, value: new Date().toISOString() })
      .onConflictDoNothing()
      .returning({ key: settings.key });

    if (!claimed) return;

    try {
      await seedData();
    } catch (error) {
      await db.delete(settings).where(sql`${settings.key} = ${SEED_MARKER}`);
      throw error;
    }
  } catch (error) {
    console.warn("[NOV] Seeding skipped (database unavailable).", error);
  }
}

/** Never rejects — a missing/unreachable database must not break rendering. */
export function ensureSeeded(): Promise<void> {
  if (!isDatabaseConfigured) return Promise.resolve();
  if (!seedPromise) {
    seedPromise = runSeed().catch((error) => {
      seedPromise = null;
      console.warn("[NOV] Seed promise failed; will retry on a later request.", error);
    });
  }
  return seedPromise;
}
