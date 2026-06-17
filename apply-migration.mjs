/**
 * apply-migration.mjs
 * Quick one-shot script to apply the audit trigger fix to your Supabase project.
 *
 * Usage:
 *   SUPABASE_SERVICE_ROLE_KEY=your_key_here node apply-migration.mjs
 *
 * OR set it in .env.local and run:
 *   node -e "require('dotenv').config({path:'.env.local'})" apply-migration.mjs
 */
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";

const url = "https://wnwkihbrteknhofstbze.supabase.co";
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!key) {
  console.error(
    "❌  Set SUPABASE_SERVICE_ROLE_KEY environment variable first.\n" +
    "   Get it from: Supabase dashboard → Settings → API → service_role key\n\n" +
    "   Then run:\n" +
    "   SUPABASE_SERVICE_ROLE_KEY=your_key node apply-migration.mjs"
  );
  process.exit(1);
}

const sql = readFileSync("database/migrations/0004_fix_audit_trigger.sql", "utf8");

// Use the Supabase Management REST API to execute raw SQL
const res = await fetch(
  `https://api.supabase.com/v1/projects/wnwkihbrteknhofstbze/database/query`,
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      // Management API requires a personal access token, not the service role key
      // If this fails, paste the SQL in the Supabase SQL editor instead
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({ query: sql }),
  }
);

const body = await res.json().catch(() => res.text());
if (res.ok) {
  console.log("✅  Migration applied successfully!");
} else {
  console.error("❌  API error:", body);
  console.log(
    "\n📋  Paste the SQL from database/migrations/0004_fix_audit_trigger.sql\n" +
    "   into https://supabase.com/dashboard/project/wnwkihbrteknhofstbze/sql/new"
  );
}
