import { Pool } from "pg";
import { getDatabaseUrl } from "@/lib/auth/env";

let pool: Pool | null = null;

export function getAuthDbPool(): Pool {
  if (!pool) {
    pool = new Pool({
      connectionString: getDatabaseUrl(),
      max: 10,
    });
  }
  return pool;
}
