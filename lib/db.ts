import "server-only";
import { SCHEMA_SQL } from "./schema";

type Row = Record<string, any>;
interface Driver {
  query(sql: string, params?: unknown[]): Promise<{ rows: Row[] }>;
}

const g = globalThis as unknown as {
  __swarmDb?: Promise<Driver>;
  __swarmReady?: Promise<void>;
};

async function createDriver(): Promise<Driver> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { Pool } = await import("pg");
    const needsSsl = !/localhost|127\.0\.0\.1/.test(url) && !/sslmode=disable/.test(url);
    const pool = new Pool({
      connectionString: url,
      max: 8,
      ssl: needsSsl ? { rejectUnauthorized: false } : undefined,
    });
    return { query: (sql, params) => pool.query(sql, params as any[]) };
  }
  // Embedded Postgres (PGlite) for local development without a database server
  const { PGlite } = await import("@electric-sql/pglite");
  const fs = await import("node:fs");
  const dir = process.env.PGLITE_DIR || ".data/pglite";
  fs.mkdirSync(dir, { recursive: true });
  const db = new PGlite(dir);
  await db.waitReady;
  return {
    query: async (sql, params) => {
      const r = await db.query(sql, params as any[]);
      return { rows: r.rows as Row[] };
    },
  };
}

async function driver(): Promise<Driver> {
  if (!g.__swarmDb) g.__swarmDb = createDriver();
  return g.__swarmDb;
}

async function exec(sql: string) {
  const d = await driver();
  // split on statement terminators that end a line; schema has no functions
  const parts = sql.split(/;\s*\n/).map((s) => s.trim()).filter(Boolean);
  for (const p of parts) await d.query(p);
}

export async function ready() {
  if (!g.__swarmReady) {
    g.__swarmReady = (async () => {
      await exec(SCHEMA_SQL);
      const { seed } = await import("./seed");
      await seed();
    })().catch((e) => {
      g.__swarmReady = undefined;
      throw e;
    });
  }
  return g.__swarmReady;
}

export async function q<T extends Row = Row>(sql: string, params: unknown[] = []): Promise<T[]> {
  await ready();
  const d = await driver();
  const r = await d.query(sql, params);
  return r.rows as T[];
}

/** Raw query that skips the readiness gate (used by schema/seed). */
export async function rawQ<T extends Row = Row>(sql: string, params: unknown[] = []): Promise<T[]> {
  const d = await driver();
  const r = await d.query(sql, params);
  return r.rows as T[];
}

export async function one<T extends Row = Row>(sql: string, params: unknown[] = []): Promise<T | undefined> {
  const rows = await q<T>(sql, params);
  return rows[0];
}

export const num = (v: unknown): number | null =>
  v === null || v === undefined || v === "" ? null : Number(v);
