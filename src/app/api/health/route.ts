import { db, isDatabaseConfigured } from "@/db";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

/**
 * Always answers 200 so deployment health checks never fail because of a
 * missing or unreachable database. The `database` field reports the mode.
 */
export async function GET() {
  if (!isDatabaseConfigured) {
    return Response.json({
      ok: true,
      service: "nov",
      database: "not-configured",
      mode: "demo",
    });
  }

  try {
    await db.execute(sql`select 1`);
    return Response.json({
      ok: true,
      service: "nov",
      database: "connected",
      mode: "database",
    });
  } catch {
    return Response.json(
      {
        ok: true,
        service: "nov",
        database: "unreachable",
        mode: "demo",
      },
      { status: 200 },
    );
  }
}
