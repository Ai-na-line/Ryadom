import pg from "pg";

const globalForPool = globalThis as unknown as { pool?: pg.Pool };

function makePool() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL не задан");
  const ssl = /sslmode=require/.test(url) ? { rejectUnauthorized: false } : undefined;
  return new pg.Pool({ connectionString: url, ssl, max: 5 });
}

export function pool(): pg.Pool {
  if (!globalForPool.pool) globalForPool.pool = makePool();
  return globalForPool.pool;
}

export async function q<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  const res = await pool().query(text, params);
  return res.rows as T[];
}

export async function one<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T | null> {
  const rows = await q<T>(text, params);
  return rows[0] ?? null;
}

export type Product = {
  id: number; name: string; volume: string; scents: string;
  lavon_price: number; owner_share: number; agent_share: number; driver_share: number;
  active: boolean; sort: number; image: string;
};
export type Agent = { id: number; name: string; phone: string; district: string; code: string; ref: string; active: boolean };
export type Driver = { id: number; name: string; phone: string; route: string; code: string; active: boolean };

export async function freeDeliveryFrom(): Promise<number> {
  const r = await one<{ value: string }>("select value from settings where key = 'free_delivery_from'");
  return r ? Number(r.value) : 15000;
}
