import { db } from "@/db";
import { orderItems, orders, products } from "@/db/schema";
import { eq, inArray } from "drizzle-orm";
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD } from "@/lib/format";

export type NewOrderInput = {
  customerName: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  note?: string;
  items: { productId: number; quantity: number }[];
};

export type NewOrderResult =
  | { ok: true; reference: string }
  | { ok: false; error: string };

function makeReference() {
  const random = Math.floor(1000 + Math.random() * 9000);
  return `NOV-${random}`;
}

export async function createOrder(input: NewOrderInput): Promise<NewOrderResult> {
  const name = input.customerName?.trim() ?? "";
  const email = input.email?.trim() ?? "";
  const phone = input.phone?.trim() ?? "";
  const address = input.address?.trim() ?? "";

  if (name.length < 2) return { ok: false, error: "Please enter your full name." };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (phone.length < 6) return { ok: false, error: "Please enter a valid phone number." };
  if (address.length < 5) return { ok: false, error: "Please enter your delivery address." };

  const cleaned = (input.items ?? [])
    .map((item) => ({
      productId: Number(item.productId),
      quantity: Math.max(1, Math.min(20, Number(item.quantity) || 1)),
    }))
    .filter((item) => Number.isInteger(item.productId) && item.productId > 0);

  if (cleaned.length === 0) return { ok: false, error: "Your bag is empty." };

  const rows = await db
    .select()
    .from(products)
    .where(inArray(products.id, cleaned.map((item) => item.productId)));

  if (rows.length === 0) return { ok: false, error: "These pieces are no longer available." };

  const lineItems = cleaned.flatMap((item) => {
    const product = rows.find((row) => row.id === item.productId);
    if (!product || !product.isActive) return [];
    return [
      {
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        imageUrl: product.imageUrl,
      },
    ];
  });

  if (lineItems.length === 0) return { ok: false, error: "These pieces are no longer available." };

  const subtotal = lineItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const total = subtotal + deliveryFee;

  let reference = makeReference();
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const [existing] = await db
      .select({ id: orders.id })
      .from(orders)
      .where(eq(orders.reference, reference))
      .limit(1);
    if (!existing) break;
    reference = makeReference();
  }

  const [order] = await db
    .insert(orders)
    .values({
      reference,
      customerName: name,
      email,
      phone,
      city: input.city?.trim() ?? "",
      address,
      note: input.note?.trim() ?? "",
      subtotal,
      deliveryFee,
      total,
      status: "new",
    })
    .returning();

  await db.insert(orderItems).values(
    lineItems.map((item) => ({
      orderId: order.id,
      productId: item.productId,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      imageUrl: item.imageUrl,
    })),
  );

  return { ok: true, reference: order.reference };
}
