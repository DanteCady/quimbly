/**
 * Seeds agency@quimbly.dev with sample client workspaces, chatbots, and analytics data.
 *
 * Usage:
 *   npm run seed:agency
 *
 * Requires .env.local with DATABASE_URL, NEXT_PUBLIC_SUPABASE_URL, and service role key.
 */

import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { hashPassword } from "better-auth/crypto";
import pg from "pg";

const { Pool } = pg;

const AGENCY_EMAIL = process.env.AGENCY_USER_EMAIL ?? "agency@quimbly.dev";
const AGENCY_PASSWORD = process.env.AGENCY_USER_PASSWORD ?? "AgencyQuimbly123!";

function requireEnv(name, value) {
  if (!value) {
    console.error(`Missing ${name}. Set it in .env.local`);
    process.exit(1);
  }
  return value;
}

async function ensureAuthUser(pool, email, password, fullName) {
  const now = new Date();
  const existing = await pool.query(`SELECT id FROM "user" WHERE email = $1`, [email]);
  const hashedPassword = await hashPassword(password);
  let userId;

  if (existing.rows[0]) {
    userId = existing.rows[0].id;
    await pool.query(
      `UPDATE "user" SET name = $1, "emailVerified" = true, "updatedAt" = $2 WHERE id = $3`,
      [fullName, now, userId]
    );
    await pool.query(
      `UPDATE account SET password = $1, "updatedAt" = $2 WHERE "userId" = $3 AND "providerId" = 'credential'`,
      [hashedPassword, now, userId]
    );
    console.log(`Updated existing agency auth user ${email}`);
  } else {
    userId = randomUUID();
    const accountId = randomUUID();
    await pool.query(
      `INSERT INTO "user" (id, name, email, "emailVerified", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, true, $4, $4)`,
      [userId, fullName, email, now]
    );
    await pool.query(
      `INSERT INTO account (id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
       VALUES ($1, $2, 'credential', $3, $4, $5, $5)`,
      [accountId, email, userId, hashedPassword, now]
    );
    console.log(`Created agency auth user ${email}`);
  }

  return userId;
}

async function ensureProfile(supabase, userId, email) {
  await supabase.from("profiles").upsert({
    id: userId,
    email,
    full_name: "Agency Demo",
    company_name: "Quimbly Partner Agency",
    plan: "agency",
    onboarding_completed: true,
    platform_tour_completed: true,
    updated_at: new Date().toISOString(),
  });

  await supabase.from("subscriptions").upsert({
    user_id: userId,
    plan: "agency",
    status: "active",
  });
}

async function seedAgencyData(supabase, userId) {
  const { count } = await supabase
    .from("client_workspaces")
    .select("id", { count: "exact", head: true })
    .eq("owner_user_id", userId);

  if ((count ?? 0) > 0) {
    console.log("Skipped sample clients — agency account already has workspaces.");
    return;
  }

  const clients = [
    {
      client_name: "Dr. Sarah Chen",
      client_email: "sarah@brightsmile.example",
      company_name: "Bright Smile Dental",
      monthly_retainer: 499,
      status: "active",
      bot: {
        name: "Bright Smile Assistant",
        business_name: "Bright Smile Dental",
        status: "live",
        lead_capture_enabled: true,
      },
      messages: 42,
      leads: 2,
    },
    {
      client_name: "Marcus Webb",
      client_email: "marcus@summitproperty.example",
      company_name: "Summit Property Group",
      monthly_retainer: 299,
      status: "active",
      bot: {
        name: "Summit Leasing Bot",
        business_name: "Summit Property Group",
        status: "draft",
        lead_capture_enabled: false,
      },
      messages: 0,
      leads: 0,
    },
    {
      client_name: "Elena Torres",
      client_email: "elena@harborlegal.example",
      company_name: "Harbor Legal",
      monthly_retainer: 399,
      status: "active",
      bot: {
        name: "Harbor Legal Intake",
        business_name: "Harbor Legal",
        status: "live",
        lead_capture_enabled: true,
      },
      messages: 18,
      leads: 1,
    },
  ];

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  for (const client of clients) {
    const { data: workspace, error: wsError } = await supabase
      .from("client_workspaces")
      .insert({
        owner_user_id: userId,
        client_name: client.client_name,
        client_email: client.client_email,
        company_name: client.company_name,
        monthly_retainer: client.monthly_retainer,
        status: client.status,
        notes: "Sample client for agency dashboard demo.",
      })
      .select("id")
      .single();

    if (wsError || !workspace) {
      console.error("Failed to create workspace:", wsError?.message);
      process.exit(1);
    }

    const { data: chatbot, error: botError } = await supabase
      .from("chatbots")
      .insert({
        user_id: userId,
        client_workspace_id: workspace.id,
        name: client.bot.name,
        business_name: client.bot.business_name,
        goal: "support",
        welcome_message: `Hi! How can ${client.company_name} help you today?`,
        lead_capture_enabled: client.bot.lead_capture_enabled,
        status: client.bot.status,
      })
      .select("id")
      .single();

    if (botError || !chatbot) {
      console.error("Failed to create chatbot:", botError?.message);
      process.exit(1);
    }

    if (client.messages > 0) {
      const usageRows = Array.from({ length: client.messages }, () => ({
        user_id: userId,
        chatbot_id: chatbot.id,
        event_type: "message",
        quantity: 1,
        created_at: new Date(
          startOfMonth.getTime() +
            Math.random() * (now.getTime() - startOfMonth.getTime())
        ).toISOString(),
      }));
      await supabase.from("usage_events").insert(usageRows);
    }

    if (client.leads > 0) {
      for (let i = 0; i < client.leads; i++) {
        await supabase.from("leads").insert({
          chatbot_id: chatbot.id,
          user_id: userId,
          name: `Sample Lead ${i + 1}`,
          email: `lead${i + 1}@example.com`,
          source: "widget",
        });
      }
    }

    if (client.messages > 0) {
      const { data: conversation } = await supabase
        .from("conversations")
        .insert({
          chatbot_id: chatbot.id,
          user_id: userId,
          visitor_id: `seed_visitor_${randomUUID().slice(0, 8)}`,
          source: "widget",
          status: "closed",
          resolved: true,
        })
        .select("id")
        .single();

      if (conversation) {
        await supabase.from("messages").insert([
          {
            conversation_id: conversation.id,
            role: "user",
            content: "What are your hours?",
          },
          {
            conversation_id: conversation.id,
            role: "assistant",
            content: "We're open Monday through Friday, 9am to 5pm.",
          },
        ]);
      }
    }

    console.log(`  + ${client.company_name} (${client.bot.status})`);
  }
}

async function main() {
  const databaseUrl = requireEnv(
    "DATABASE_URL or SUPABASE_DB_URL",
    process.env.DATABASE_URL ?? process.env.SUPABASE_DB_URL
  );
  const url = requireEnv("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = requireEnv(
    "SUPABASE_SECRET_KEY or SUPABASE_SERVICE_ROLE_KEY",
    process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const pool = new Pool({ connectionString: databaseUrl });

  try {
    const userId = await ensureAuthUser(pool, AGENCY_EMAIL, AGENCY_PASSWORD, "Agency Demo");
    await ensureProfile(supabase, userId, AGENCY_EMAIL);
    await seedAgencyData(supabase, userId);

    console.log("\n✓ Agency user ready\n");
    console.log(`  Email:    ${AGENCY_EMAIL}`);
    console.log(`  Password: ${AGENCY_PASSWORD}`);
    console.log(`  Plan:     Agency (client workspaces enabled)`);
    console.log(
      `\n  Login: ${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/login\n`
    );
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
