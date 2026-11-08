import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

/**
 * Never throw at module-evaluation time: this module is imported by pages that
 * are evaluated while the production build collects route data. A hard throw
 * there fails `next build` on Vercel when `DATABASE_URL` is not set for the
 * build environment. Instead we warn and let requests surface a clear error.
 */
const databaseUrl = process.env.DATABASE_URL;

export const isDatabaseConfigured = typeof databaseUrl === "string" && databaseUrl.length > 0;

if (!isDatabaseConfigured) {
  console.warn(
    "[NOV] DATABASE_URL is not set. The site will render, but database-backed " +
      "requests will fail until it is configured (see .env.example).",
  );
}

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

export const pool =
  globalForDb.__arenaNextJsPostgresqlPool ??
  new Pool({
    connectionString: databaseUrl,
    max: 10,
    // Managed providers (Neon, Supabase, Railway) terminate TLS at the edge.
    ssl: databaseUrl?.includes("sslmode=require") ? { rejectUnauthorized: false } : undefined,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

export const db = drizzle(pool);
