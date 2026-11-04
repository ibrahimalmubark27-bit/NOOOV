import { createOrder, type NewOrderInput } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as Partial<NewOrderInput>;
    const result = await createOrder({
      customerName: payload.customerName ?? "",
      email: payload.email ?? "",
      phone: payload.phone ?? "",
      city: payload.city ?? "",
      address: payload.address ?? "",
      note: payload.note ?? "",
      items: Array.isArray(payload.items) ? payload.items : [],
    });

    if (!result.ok) {
      return Response.json(result, { status: 400 });
    }
    return Response.json(result, { status: 201 });
  } catch {
    return Response.json(
      { ok: false, error: "We could not place your order. Please try again." },
      { status: 500 },
    );
  }
}
