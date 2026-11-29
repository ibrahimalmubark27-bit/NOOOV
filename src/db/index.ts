import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

/**
 * OPTION A — PostgreSQL edition.
 *
 * The connection string is read from the first available environment variable,
 * so the project works with Vercel Postgres, Neon, Supabase, Railway or a plain
 * self-hosted database without any code changes:
 *
 *   DATABASE_URL → POSTGRES_URL → POSTGRES_PRISMA_URL →
 *   POSTGRES_URL_NON_POOLING → PRISMA_DATABASE_URL
 *
 * This module must never throw while being evaluated: Next.js imports it while
 * collecting route data during `next build`, so a throw here would fail the
 * build on Vercel when no database is configured yet. In that case the app
 * transparently serves the built-in catalogue (`src/lib/demo-store.ts`).
 */
const CANDIDATES = [
  "DATABASE_URL",
  "POSTGRES_URL",
  "POSTGRES_PRISMA_URL",
  "DATABASE_URL_UNPOOLED",
  "POSTGRES_URL_NON_POOLING",
  "PRISMA_DATABASE_URL",
] as const;

const detected = CANDIDATES.map((name) => ({
  name,
  value: process.env[name]?.trim(),
})).find((entry) => Boolean(entry.value));

const databaseUrl = detected?.value;

/** Name of the environment variable actually in use, or `null`. */
export const databaseEnvVar: string | null = detected?.name ?? null;

export const isDatabaseConfigured = Boolean(databaseUrl);

/** Safe connection summary for status screens — never includes credentials. */
export function databaseSummary() {
  if (!databaseUrl) return null;
  try {
    const parsed = new URL(databaseUrl);
    return {
      host: parsed.hostname,
      port: parsed.port || "5432",
      database: parsed.pathname.replace(/^\//, "") || "(default)",
      ssl: /sslmode=require|sslmode=verify/.test(databaseUrl) || parsed.hostname !== "localhost",
      source: detected?.name ?? "DATABASE_URL",
    };
  } catch {
    return { host: "unknown", port: "5432", database: "unknown", ssl: false, source: detected?.name ?? "DATABASE_URL" };
  }
}

if (!isDatabaseConfigured && process.env.NODE_ENV !== "test") {
  console.info(
    "[NOV Option A] No PostgreSQL connection string found " +
      `(checked: ${CANDIDATES.join(", ")}). Serving the built-in catalogue until one is set.`,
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
    // Managed providers (Neon, Supabase, Vercel, Railway) terminate TLS at the edge.
    ssl: databaseUrl?.includes("sslmode=require") ? { rejectUnauthorized: false } : undefined,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

export const db = drizzle(pool);
