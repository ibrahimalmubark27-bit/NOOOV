import { eq } from "drizzle-orm";
import { db, isDatabaseConfigured } from "@/db";
import { media } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const numericId = Number(id);

  if (!Number.isInteger(numericId) || numericId <= 0 || !isDatabaseConfigured) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const [row] = await db.select().from(media).where(eq(media.id, numericId)).limit(1);
    if (!row) return new Response("Not found", { status: 404 });

    const bytes = Uint8Array.from(Buffer.from(row.data, "base64"));
    return new Response(bytes, {
      headers: {
        "Content-Type": row.mimeType,
        "Content-Length": String(bytes.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
