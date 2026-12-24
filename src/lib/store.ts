import { isPostgresEnabled } from "@/db";
import { localStore } from "./store-local";
import { pgStore } from "./store-pg";

export function getStorageMode(): "postgres" | "local" {
  return isPostgresEnabled ? "postgres" : "local";
}

/**
 * Unified async data store:
 * - Uses Drizzle ORM + PostgreSQL automatically when DATABASE_URL is configured.
 * - Falls back seamlessly to local JSON (.data/lpk-db.json) for instant zero-config dev.
 */
export const store = isPostgresEnabled ? pgStore : localStore;
