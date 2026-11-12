import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

/**
 * The database is entirely optional.
 *
 * This module must never throw while being evaluated: Next.js imports it while
 * collecting route data during `next build`, so a throw here fails the whole
 * build on Vercel when `DATABASE_URL` is absent. When no connection string is
 * configured the app transparently serves the built-in catalogue in
 * `src/lib/demo-store.ts`, and writes are kept in memory for the session.
 */
const databaseUrl = process.env.DATABASE_URL?.trim();

export const isDatabaseConfigured = Boolean(databaseUrl);

if (!isDatabaseConfigured && process.env.NODE_ENV !== "test") {
  console.info(
    "[NOV] DATABASE_URL is not set — running in built-in demo mode. " +
      "All pages and APIs stay functional; data is not persisted.",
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
    connectionTimeoutMillis: 8_000,
    idleTimeoutMillis: 30_000,
    // Managed providers (Neon, Supabase, Railway) terminate TLS at the edge.
    ssl: databaseUrl?.includes("sslmode=require") ? { rejectUnauthorized: false } : undefined,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

export const db = drizzle(pool);
