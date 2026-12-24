import postgres from "postgres";
import { loadLocalEnv } from "./env.ts";

loadLocalEnv();

/**
 * Idempotent schema sync for Supabase / Neon PostgreSQL 17.
 * Safely creates any new tables (like password_reset_tokens) without hitting
 * drizzle-kit 0.30.x's PG17 check-constraint introspection bug.
 */
async function syncSchema() {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    console.log("DATABASE_URL belum diisi di .env.");
    process.exit(1);
  }

  const sql = postgres(connectionString, { max: 1, prepare: false });
  console.log("Menyinkronkan skema tabel baru ke PostgreSQL...");

  await sql`
    CREATE TABLE IF NOT EXISTS "public"."password_reset_tokens" (
      "id" text PRIMARY KEY NOT NULL,
      "user_id" text NOT NULL REFERENCES "public"."users"("id") ON DELETE CASCADE,
      "token_hash" text NOT NULL UNIQUE,
      "expires_at" timestamp NOT NULL,
      "used_at" timestamp,
      "created_at" timestamp DEFAULT now() NOT NULL
    );
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS "public"."feedbacks" (
      "id" text PRIMARY KEY NOT NULL,
      "user_id" text REFERENCES "public"."users"("id") ON DELETE SET NULL,
      "user_name" text NOT NULL,
      "user_email" text NOT NULL,
      "category" text DEFAULT 'saran' NOT NULL,
      "message" text NOT NULL,
      "created_at" timestamp DEFAULT now() NOT NULL
    );
  `;

  // Also ensure chapters.live_zoom_url is dropped cleanly if it existed from earlier push
  await sql`
    ALTER TABLE "public"."chapters" DROP COLUMN IF EXISTS "live_zoom_url";
  `;

  await sql.end();
  console.log("Sinkronisasi tabel selesai! Tabel password_reset_tokens & feedbacks siap dipakai.");
  process.exit(0);
}

syncSchema().catch((err) => {
  console.error("Sync error:", err);
  process.exit(1);
});
