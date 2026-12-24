import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db, isPostgresEnabled } from "@/db";
import { getStorageMode } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const storage = getStorageMode();

  if (!isPostgresEnabled || !db) {
    return NextResponse.json({
      ok: true,
      storage,
      dbConnected: false,
      message: "Berjalan dalam mode lokal (.data/lpk-db.json). Isi DATABASE_URL di .env untuk PostgreSQL.",
    });
  }

  try {
    await db.execute(sql`SELECT 1`);
    return NextResponse.json({
      ok: true,
      storage,
      dbConnected: true,
      message: "Terhubung ke PostgreSQL (Drizzle ORM).",
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        storage,
        dbConnected: false,
        error: err instanceof Error ? err.message : "Gagal terhubung ke PostgreSQL.",
      },
      { status: 500 }
    );
  }
}
