import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { generateJapaneseAudio, getAvailableTtsProviders } from "@/lib/tts";
import { getAudioStorageProvider, saveAudioBuffer } from "@/lib/audio-storage";

const generateSchema = z.object({
  text: z.string().min(1, "Teks bahasa Jepang wajib diisi.").max(600),
  provider: z.enum(["gemini", "elevenlabs"]).default("gemini"),
  voiceName: z.string().optional(),
});

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return NextResponse.json({
    providers: getAvailableTtsProviders(),
    storage: getAudioStorageProvider(),
  });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = generateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Input tidak valid." },
        { status: 400 }
      );
    }

    const generated = await generateJapaneseAudio({
      text: parsed.data.text.trim(),
      provider: parsed.data.provider,
      voiceName: parsed.data.voiceName,
    });

    const saved = await saveAudioBuffer({
      buffer: generated.buffer,
      contentType: generated.contentType,
      extension: generated.extension,
      prefix: parsed.data.provider,
    });

    return NextResponse.json({
      ok: true,
      url: saved.url,
      storage: saved.storage,
      provider: parsed.data.provider,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Gagal membuat audio AI.",
      },
      { status: 400 }
    );
  }
}
