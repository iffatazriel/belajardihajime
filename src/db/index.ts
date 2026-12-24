import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres, { type Sql } from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL?.trim();

export const isPostgresEnabled = Boolean(
  connectionString && connectionString.length > 0
);

declare global {
  // Prevent connection pool exhaustion during Next.js dev HMR
  var __nihongoPgClient: Sql | undefined;
  var __nihongoDrizzleDb: PostgresJsDatabase<typeof schema> | undefined;
}

function initDb(): {
  client: Sql | null;
  db: PostgresJsDatabase<typeof schema> | null;
} {
  if (!isPostgresEnabled || !connectionString) {
    return { client: null, db: null };
  }

  if (!globalThis.__nihongoPgClient) {
    // prepare: false + fetch_types: false are essential for Supabase Supavisor Transaction Pooler (port 6543)
    // to prevent startup pg_type roundtrips and statement timeouts (code 57014).
    globalThis.__nihongoPgClient = postgres(connectionString, {
      max: 3,
      idle_timeout: 20,
      max_lifetime: 60 * 5,
      connect_timeout: 15,
      prepare: false,
      fetch_types: false,
    });
  }

  if (!globalThis.__nihongoDrizzleDb) {
    globalThis.__nihongoDrizzleDb = drizzle(globalThis.__nihongoPgClient, {
      schema,
    });
  }

  return {
    client: globalThis.__nihongoPgClient,
    db: globalThis.__nihongoDrizzleDb,
  };
}

const { client, db } = initDb();

export { client as pgClient, db };
