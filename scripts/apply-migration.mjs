/**
 * Applies SQL migrations from supabase/migrations/.
 *
 * Tracks applied files in schema_migrations so existing databases are not
 * re-run from 001 on every invoke. On first use, already-applied migrations
 * are detected from the live schema and marked without re-executing.
 *
 * Usage:
 *   npm run db:migrate              # apply pending migrations only
 *   npm run db:migrate -- 006       # apply only 006_builder_layout_and_knowledge_order.sql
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

async function ensureMigrationsTable(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      filename TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
}

async function isRecorded(client, filename) {
  const { rows } = await client.query(
    "SELECT 1 FROM schema_migrations WHERE filename = $1 LIMIT 1",
    [filename]
  );
  return rows.length > 0;
}

async function recordMigration(client, filename) {
  await client.query(
    "INSERT INTO schema_migrations (filename) VALUES ($1) ON CONFLICT DO NOTHING",
    [filename]
  );
}

async function columnExists(client, table, column) {
  const { rows } = await client.query(
    `SELECT 1
     FROM information_schema.columns
     WHERE table_schema = 'public'
       AND table_name = $1
       AND column_name = $2
     LIMIT 1`,
    [table, column]
  );
  return rows.length > 0;
}

async function tableExists(client, table) {
  const { rows } = await client.query(
    `SELECT 1
     FROM information_schema.tables
     WHERE table_schema = 'public'
       AND table_name = $1
     LIMIT 1`,
    [table]
  );
  return rows.length > 0;
}

async function planCheckIncludesFree(client) {
  const { rows } = await client.query(`
    SELECT pg_get_constraintdef(c.oid) AS definition
    FROM pg_constraint c
    JOIN pg_class rel ON rel.oid = c.conrelid
    JOIN pg_namespace n ON n.oid = rel.relnamespace
    WHERE n.nspname = 'public'
      AND rel.relname = 'profiles'
      AND c.conname = 'profiles_plan_check'
    LIMIT 1
  `);
  return rows[0]?.definition?.includes("'free'") ?? false;
}

/** Best-effort detection for databases created before schema_migrations existed. */
async function detectApplied(client, filename) {
  switch (filename) {
    case "001_initial_schema.sql":
      return tableExists(client, "profiles");
    case "002_platform_tour_completed.sql":
      return columnExists(client, "profiles", "platform_tour_completed");
    case "003_conversation_status.sql":
      return columnExists(client, "conversations", "status");
    case "004_pre_chat_lead_gate.sql":
      return columnExists(client, "chatbots", "pre_chat_gate_enabled");
    case "005_free_plan.sql":
      return planCheckIncludesFree(client);
    case "006_builder_layout_and_knowledge_order.sql":
      return columnExists(client, "chatbot_knowledge_items", "sort_order");
    default:
      return false;
  }
}

async function bootstrapExistingMigrations(client, files) {
  for (const file of files) {
    if (await isRecorded(client, file)) continue;
    if (await detectApplied(client, file)) {
      await recordMigration(client, file);
    }
  }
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
  const allFiles = listMigrations();
  const files = listMigrations(filter);
  if (files.length === 0) {
    console.error(filter ? `No migration matching "${filter}"` : "No migration files found");
    process.exit(1);
  }

  const client = new pg.Client({ connectionString, ssl: { rejectUnauthorized: false } });
  await client.connect();

  try {
    await ensureMigrationsTable(client);
    await bootstrapExistingMigrations(client, allFiles);

    for (const file of files) {
      if (await isRecorded(client, file)) {
        console.log(`• Skipped ${file} (already applied)`);
        continue;
      }

      const sql = readFileSync(join(migrationsDir, file), "utf8");
      await client.query(sql);
      await recordMigration(client, file);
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
