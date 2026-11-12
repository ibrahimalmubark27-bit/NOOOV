import { inArray } from "drizzle-orm";
import { db, isDatabaseConfigured } from "@/db";
import { orderItems, orders, products } from "@/db/schema";
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD } from "@/lib/format";
import * as demo from "@/lib/demo-store";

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
  | { ok: true; reference: string; demo?: boolean }
  | { ok: false; error: string };

function validate(input: NewOrderInput): { error: string } | { value: NewOrderInput } {
  const customerName = input.customerName?.trim() ?? "";
  const email = input.email?.trim() ?? "";
  const phone = input.phone?.trim() ?? "";
  const address = input.address?.trim() ?? "";

  if (customerName.length < 2) return { error: "Please enter your full name." };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return { error: "Please enter a valid email address." };
  }
  if (phone.length < 6) return { error: "Please enter a valid phone number." };
  if (address.length < 5) return { error: "Please enter your delivery address." };

  const items = (input.items ?? [])
    .map((item) => ({
      productId: Number(item.productId),
      quantity: Math.max(1, Math.min(20, Number(item.quantity) || 1)),
    }))
    .filter((item) => Number.isInteger(item.productId) && item.productId > 0);

  if (items.length === 0) return { error: "Your bag is empty." };

  return { value: { ...input, customerName, email, phone, address, items } };
}

function makeReference() {
  return `NOV-${Math.floor(1000 + Math.random() * 9000)}`;
}

export async function createOrder(rawInput: NewOrderInput): Promise<NewOrderResult> {
  const parsed = validate(rawInput);
  if ("error" in parsed) return { ok: false, error: parsed.error };
  const input = parsed.value;

  if (!isDatabaseConfigured) {
    return demo.createOrder(input);
  }

  try {
    const rows = await db
      .select()
      .from(products)
      .where(inArray(products.id, input.items.map((item) => item.productId)));

    const lineItems = input.items.flatMap((item) => {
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

    if (lineItems.length === 0) {
      return { ok: false, error: "These pieces are no longer available." };
    }

    const subtotal = lineItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
    const total = subtotal + deliveryFee;

    const [order] = await db
      .insert(orders)
      .values({
        reference: makeReference(),
        customerName: input.customerName,
        email: input.email,
        phone: input.phone,
        city: input.city?.trim() ?? "",
        address: input.address,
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
  } catch (error) {
    // A configured-but-unreachable database should not lose the sale in a
    // preview deployment; fall back to the in-memory catalogue.
    console.warn("[NOV] Order could not be persisted to PostgreSQL, using demo store.", error);
    return demo.createOrder(input);
  }
}
