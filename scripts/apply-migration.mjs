/**
 * Applies SQL migrations from supabase/migrations/.
 *
 * Usage:
 *   npm run db:migrate              # applies all migrations in order
 *   npm run db:migrate -- 002       # applies only 002_platform_tour_completed.sql
 *
 * Requires SUPABASE_DB_URL in .env.local (Supabase → Project Settings → Database → URI).
 */

import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const __dirname = dirname(fileURLToPath(import.meta.url));
const migrationsDir = join(__dirname, "..", "supabase", "migrations");

function listMigrations(filterPrefix) {
  const files = readdirSync(migrationsDir)
    .filter((name) => /^\d+_.+\.sql$/.test(name))
    .sort();

  if (!filterPrefix) return files;
  return files.filter((name) => name.startsWith(filterPrefix));
}

async function main() {
  const connectionString = process.env.SUPABASE_DB_URL;
  if (!connectionString) {
    console.error(
      "Missing SUPABASE_DB_URL in .env.local.\n" +
        "Get it from Supabase → Project Settings → Database → Connection string → URI."
    );
    process.exit(1);
  }

  const filter = process.argv[2]?.replace(/\.sql$/, "");
  const files = listMigrations(filter);
  if (files.length === 0) {
    console.error(filter ? `No migration matching "${filter}"` : "No migration files found");
    process.exit(1);
  }

  const client = new pg.Client({ connectionString, ssl: { rejectUnauthorized: false } });
  await client.connect();

  try {
    for (const file of files) {
      const sql = readFileSync(join(migrationsDir, file), "utf8");
      await client.query(sql);
      console.log(`✓ Applied ${file}`);
    }
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error("Migration failed:", err.message);
  process.exit(1);
});
