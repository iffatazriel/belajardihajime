import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";
import { loadLocalEnv } from "./env.ts";
import * as schema from "./schema.ts";
import { generateJapaneseAudio } from "../lib/tts.ts";
import { saveAudioBuffer } from "../lib/audio-storage.ts";

loadLocalEnv();

async function run() {
  const provider = process.env.ELEVENLABS_API_KEY?.trim()
    ? "elevenlabs"
    : process.env.GEMINI_API_KEY?.trim()
      ? "gemini"
      : null;

  if (!provider) {
    console.error(
      "ELEVENLABS_API_KEY atau GEMINI_API_KEY belum diisi di file .env!"
    );
    process.exit(1);
  }

  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    console.error("DATABASE_URL belum diisi di .env!");
    process.exit(1);
  }

  const client = postgres(connectionString, { max: 1, prepare: false });
  const db = drizzle(client, { schema });

  console.log(`Mulai generate audio otomatis menggunakan: ${provider.toUpperCase()}`);

  // 1. Choukai Questions
  const choukaiList = await db
    .select()
    .from(schema.questions)
    .where(eq(schema.questions.type, "choukai"));

  let count = 0;
  for (const q of choukaiList) {
    if (q.audioUrl && q.audioUrl.trim().length > 0) continue;
    const text = q.payloadJson.audioText;
    if (!text) continue;

    process.stdout.write(`  [Choukai ${q.id}] "${text}" ... `);
    const gen = await generateJapaneseAudio({ text, provider });
    const saved = await saveAudioBuffer({
      buffer: gen.buffer,
      contentType: gen.contentType,
      extension: gen.extension,
      prefix: `choukai-${q.id}`,
    });
    await db
      .update(schema.questions)
      .set({ audioUrl: saved.url })
      .where(eq(schema.questions.id, q.id));
    console.log(`OK (${saved.storage}: ${saved.url})`);
    count++;
  }

  // 2. Lesson Vocabulary
  const lessonList = await db.select().from(schema.lessons);
  for (const lesson of lessonList) {
    let changed = false;
    const updatedVocab = [];
    for (const v of lesson.vocabJson) {
      if (v.audioUrl && v.audioUrl.trim().length > 0) {
        updatedVocab.push(v);
        continue;
      }
      const text = v.reading || v.japanese;
      process.stdout.write(`  [Vocab ${v.id}] "${text}" ... `);
      const gen = await generateJapaneseAudio({ text, provider });
      const saved = await saveAudioBuffer({
        buffer: gen.buffer,
        contentType: gen.contentType,
        extension: gen.extension,
        prefix: `vocab-${v.id}`,
      });
      updatedVocab.push({ ...v, audioUrl: saved.url });
      changed = true;
      console.log(`OK (${saved.storage}: ${saved.url})`);
      count++;
    }
    if (changed) {
      await db
        .update(schema.lessons)
        .set({ vocabJson: updatedVocab })
        .where(eq(schema.lessons.id, lesson.id));
    }
  }

  await client.end();
  console.log(`\nSelesai! Total ${count} audio baru berhasil dibuat dan tersimpan ke Supabase.`);
  process.exit(0);
}

run().catch((err) => {
  console.error("\nError generate audio:", err);
  process.exit(1);
});
