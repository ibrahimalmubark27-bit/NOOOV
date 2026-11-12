import { db, isDatabaseConfigured } from "@/db";
import { media } from "@/db/schema";
import { isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

const MAX_SIZE = 4 * 1024 * 1024;

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  if (!isDatabaseConfigured) {
    return Response.json(
      {
        ok: false,
        error:
          "Image upload needs a database. Add DATABASE_URL, or paste an image path such as /images/hero.jpg.",
      },
      { status: 503 },
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return Response.json({ ok: false, error: "No file received." }, { status: 400 });
    }
    if (!file.type.startsWith("image/")) {
      return Response.json({ ok: false, error: "Only images can be uploaded." }, { status: 400 });
    }
    if (file.size === 0 || file.size > MAX_SIZE) {
      return Response.json(
        { ok: false, error: "Image must be smaller than 4MB." },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const [row] = await db
      .insert(media)
      .values({
        filename: file.name.slice(0, 120) || "upload",
        mimeType: file.type,
        data: buffer.toString("base64"),
      })
      .returning({ id: media.id });

    return Response.json({ ok: true, url: `/api/media/${row.id}` });
  } catch {
    return Response.json({ ok: false, error: "Upload failed." }, { status: 500 });
  }
}
