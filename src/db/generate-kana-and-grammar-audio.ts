import { loadLocalEnv } from "./env.ts";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import postgres from "postgres";
import { HIRAGANA_LIST, KATAKANA_LIST } from "../data/kana.ts";
import { saveAudioBuffer } from "../lib/audio-storage.ts";

loadLocalEnv();

const MANIFEST_PATH = path.join(process.cwd(), "src", "data", "audio-manifest.json");

function normalizeKey(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.length === 1) {
    const code = trimmed.charCodeAt(0);
    if (code >= 0x30a1 && code <= 0x30f6) {
      return String.fromCharCode(code - 0x60);
    }
  }
  return trimmed;
}

function loadManifest(): Record<string, string> {
  if (!fs.existsSync(MANIFEST_PATH)) return {};
  try {
    return JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf-8"));
  } catch {
    return {};
  }
}

function saveManifest(data: Record<string, string>) {
  const sorted: Record<string, string> = {};
  for (const key of Object.keys(data).sort()) {
    sorted[key] = data[key];
  }
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(sorted, null, 2) + "\n", "utf-8");
}

async function callElevenLabsJapanese(text: string): Promise<Buffer> {
  const apiKey = process.env.ELEVENLABS_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("ELEVENLABS_API_KEY belum diisi di .env.");
  }

  const voiceId =
    process.env.ELEVENLABS_VOICE_ID?.trim() || "EXAVITQu4vr4xnSDxMaL";

  // eleven_flash_v2_5 supports explicit language_code="ja" (prevents 1-char kana mis-detection)
  // and uses 0.5x credits while staying ultra-crisp for Japanese pronunciation!
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`,
    {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        model_id: "eleven_flash_v2_5",
        language_code: "ja",
        voice_settings: {
          stability: 0.65,
          similarity_boost: 0.75,
        },
      }),
    }
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`ElevenLabs error (${res.status}): ${errText.slice(0, 220)}`);
  }

  return Buffer.from(await res.arrayBuffer());
}

async function generateWithRetry(text: string, maxRetries = 3): Promise<Buffer> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await callElevenLabsJapanese(text);
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes("(401)") || msg.includes("(403)") || msg.includes("quota_exceeded")) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 1200 * attempt));
    }
  }
  throw lastErr;
}

async function main() {
  const manifest = loadManifest();

  // 1. Collect all unique Kana syllables (71), Kana example words (140), and Grammar example sentences
  const targets = new Map<string, { speakText: string; category: string }>();

  for (const k of HIRAGANA_LIST) {
    const key = normalizeKey(k.char);
    if (!targets.has(key)) {
      // Single kana pronounced cleanly with Japanese period
      targets.set(key, { speakText: `${k.char}。`, category: "kana-char" });
    }
    const exKey = normalizeKey(k.example.jp);
    if (!targets.has(exKey)) {
      targets.set(exKey, { speakText: k.example.jp, category: "kana-word" });
    }
  }

  for (const k of KATAKANA_LIST) {
    const key = normalizeKey(k.char);
    if (!targets.has(key)) {
      targets.set(key, { speakText: `${k.char}。`, category: "kana-char" });
    }
    const exKey = normalizeKey(k.example.jp);
    if (!targets.has(exKey)) {
      targets.set(exKey, { speakText: k.example.jp, category: "kana-word" });
    }
  }

  // 2. Also pull all live Grammar examples from Supabase (and verify missing vocab/choukai)
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (databaseUrl) {
    const sql = postgres(databaseUrl, {
      max: 1,
      prepare: false,
      fetch_types: false,
      connect_timeout: 15,
    });
    try {
      const lessonRows = await sql<{ id: string; grammar_json: unknown; vocab_json: unknown }[]>`
        SELECT id, grammar_json, vocab_json FROM lessons
      `;
      let missingVocabCount = 0;
      for (const row of lessonRows) {
        const grammars = Array.isArray(row.grammar_json) ? row.grammar_json : [];
        for (const g of grammars) {
          const examples = Array.isArray(g?.examples) ? g.examples : [];
          for (const ex of examples) {
            if (typeof ex?.jp === "string" && ex.jp.trim()) {
              const exKey = normalizeKey(ex.jp);
              if (!targets.has(exKey)) {
                targets.set(exKey, {
                  speakText: ex.reading?.trim() || ex.jp.trim(),
                  category: "grammar-ex",
                });
              }
            }
          }
        }
        const vocabs = Array.isArray(row.vocab_json) ? row.vocab_json : [];
        for (const v of vocabs) {
          if (!v?.audioUrl) missingVocabCount++;
        }
      }

      const missingChoukai = await sql<{ id: string }[]>`
        SELECT id FROM questions
        WHERE type = 'choukai' AND (audio_url IS NULL OR trim(audio_url) = '')
      `;
      console.log(
        `DB check: missing vocab audio=${missingVocabCount}, missing choukai audio=${missingChoukai.length}`
      );
    } finally {
      await sql.end();
    }
  }

  const pending = [...targets.entries()].filter(([key]) => !manifest[key]);
  console.log(
    `Total target audio: ${targets.size} | Sudah ada: ${targets.size - pending.length} | Perlu digenerate: ${pending.length}`
  );

  if (pending.length === 0) {
    console.log("Semua audio Kana & Pola Kalimat sudah lengkap!");
    return;
  }

  let completed = 0;
  const CONCURRENCY = 2; // Safe for ElevenLabs free-tier concurrency limit
  let cursor = 0;

  async function worker() {
    while (cursor < pending.length) {
      const idx = cursor++;
      const [key, info] = pending[idx];
      const hash = crypto.createHash("sha1").update(key).digest("hex").slice(0, 12);
      const fixedFilename = `${info.category}-${hash}.mp3`;

      const mp3Buffer = await generateWithRetry(info.speakText);
      const saved = await saveAudioBuffer({
        buffer: mp3Buffer,
        contentType: "audio/mpeg",
        extension: "mp3",
        fixedFilename,
      });

      manifest[key] = saved.url;
      completed++;

      if (completed % 10 === 0 || completed === pending.length) {
        saveManifest(manifest);
        console.log(`Progress: ${completed}/${pending.length} (${key} -> ${saved.storage})`);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  saveManifest(manifest);
  console.log(`\nSELESAI! Total ${Object.keys(manifest).length} audio tersimpan di src/data/audio-manifest.json`);
}

main().catch((err) => {
  console.error("Gagal generate audio:", err);
  process.exit(1);
});
