import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { store } from "@/lib/store";
import { generateJapaneseAudio } from "@/lib/tts";
import { saveAudioBuffer } from "@/lib/audio-storage";

const attachSchema = z.object({
  targetType: z.enum(["question", "vocab"]),
  questionId: z.string().optional(),
  lessonId: z.string().optional(),
  vocabId: z.string().optional(),
  text: z.string().min(1),
  provider: z.enum(["gemini", "elevenlabs"]).default("elevenlabs"),
  voiceName: z.string().optional(),
});

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const missing = await store.getMissingAudioItems();
  return NextResponse.json(missing);
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = attachSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Parameter tidak valid." },
        { status: 400 }
      );
    }

    const { targetType, questionId, lessonId, vocabId, text, provider, voiceName } =
      parsed.data;

    const generated = await generateJapaneseAudio({
      text: text.trim(),
      provider,
      voiceName,
    });

    const prefix =
      targetType === "question"
        ? `choukai-${questionId || "q"}`
        : `vocab-${vocabId || "v"}`;

    const saved = await saveAudioBuffer({
      buffer: generated.buffer,
      contentType: generated.contentType,
      extension: generated.extension,
      prefix,
    });

    if (targetType === "question") {
      if (!questionId) {
        return NextResponse.json(
          { error: "questionId wajib diisi." },
          { status: 400 }
        );
      }
      await store.updateQuestionAudioUrl(questionId, saved.url);
    } else {
      if (!lessonId || !vocabId) {
        return NextResponse.json(
          { error: "lessonId dan vocabId wajib diisi." },
          { status: 400 }
        );
      }
      await store.updateLessonVocabAudioUrl(lessonId, vocabId, saved.url);
    }

    return NextResponse.json({
      ok: true,
      url: saved.url,
      storage: saved.storage,
      provider,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Gagal generate & simpan audio.",
      },
      { status: 400 }
    );
  }
}
