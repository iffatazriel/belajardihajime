import fs from "fs";
import path from "path";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";
import { loadLocalEnv } from "./env.ts";
import * as schema from "./schema.ts";
import {
  isSupabaseStorageConfigured,
  saveAudioBuffer,
} from "../lib/audio-storage.ts";

loadLocalEnv();

async function migrateLocalAudioToSupabase() {
  if (!isSupabaseStorageConfigured()) {
    console.error(
      "SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib diisi di .env sebelum migrasi audio!"
    );
    process.exit(1);
  }

  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    console.error("DATABASE_URL belum diisi di .env!");
    process.exit(1);
  }

  const localDir = path.join(process.cwd(), "public", "uploads", "audio");
  if (!fs.existsSync(localDir)) {
    console.log("Tidak ada folder public/uploads/audio — tidak ada file lokal untuk dimigrasi.");
    process.exit(0);
  }

  const client = postgres(connectionString, {
    max: 1,
    prepare: false,
    fetch_types: false,
  });
  const db = drizzle(client, { schema });

  const uploadedMap = new Map<string, string>();

  async function ensureUploaded(localUrl: string): Promise<string | null> {
    if (!localUrl.startsWith("/uploads/audio/")) return null;
    if (uploadedMap.has(localUrl)) return uploadedMap.get(localUrl)!;

    const filename = path.basename(localUrl);
    const fullPath = path.join(localDir, filename);
    if (!fs.existsSync(fullPath)) return null;

    const ext = path.extname(filename).replace(".", "").toLowerCase() || "mp3";
    const contentType =
      ext === "wav"
        ? "audio/wav"
        : ext === "ogg"
          ? "audio/ogg"
          : ext === "m4a"
            ? "audio/mp4"
            : "audio/mpeg";
    const buffer = fs.readFileSync(fullPath);

    const saved = await saveAudioBuffer({
      buffer,
      contentType,
      extension: ext,
      fixedFilename: filename,
    });
    uploadedMap.set(localUrl, saved.url);
    console.log(`  Uploaded ${filename} -> ${saved.url}`);
    return saved.url;
  }

  console.log("Memigrasikan audio lokal ke Supabase Storage...");

  const qRows = await db.select().from(schema.questions);
  let qUpdated = 0;
  for (const q of qRows) {
    if (!q.audioUrl || !q.audioUrl.startsWith("/uploads/audio/")) continue;
    const remoteUrl = await ensureUploaded(q.audioUrl);
    if (remoteUrl) {
      await db
        .update(schema.questions)
        .set({ audioUrl: remoteUrl })
        .where(eq(schema.questions.id, q.id));
      qUpdated++;
    }
  }

  const lRows = await db.select().from(schema.lessons);
  let vUpdated = 0;
  for (const les of lRows) {
    let changed = false;
    const nextVocab = [];
    for (const v of les.vocabJson) {
      if (v.audioUrl && v.audioUrl.startsWith("/uploads/audio/")) {
        const remoteUrl = await ensureUploaded(v.audioUrl);
        if (remoteUrl) {
          nextVocab.push({ ...v, audioUrl: remoteUrl });
          changed = true;
          vUpdated++;
          continue;
        }
      }
      nextVocab.push(v);
    }
    if (changed) {
      await db
        .update(schema.lessons)
        .set({ vocabJson: nextVocab })
        .where(eq(schema.lessons.id, les.id));
    }
  }

  await client.end();
  console.log(
    `\nSelesai! ${uploadedMap.size} file terunggah ke Supabase Storage (${qUpdated} soal & ${vUpdated} kosakata diperbarui).`
  );
  process.exit(0);
}

migrateLocalAudioToSupabase().catch((err) => {
  console.error("Gagal migrasi audio:", err);
  process.exit(1);
});
