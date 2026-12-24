import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getStorageMode, store } from "@/lib/store";
import { getAvailableTtsProviders } from "@/lib/tts";
import { getAudioStorageProvider } from "@/lib/audio-storage";
import {
  AdminDashboardClient,
  type MissingAudioData,
  type MissingAudioQuestion,
  type MissingAudioVocab,
} from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/login");

  const data = await store.getAdminOverview();

  // Compute missing audio directly in memory from already-fetched questions & lessons (0 extra DB queries)
  const missingQuestions: MissingAudioQuestion[] = data.questions
    .filter(
      (q) =>
        q.type === "choukai" &&
        (!q.audioUrl || q.audioUrl.trim().length === 0) &&
        Boolean(q.payloadJson.audioText)
    )
    .map((q) => ({
      targetType: "question",
      id: `q:${q.id}`,
      questionId: q.id,
      label: `[${q.examScope}] ${q.payloadJson.prompt.slice(0, 60)}`,
      text: q.payloadJson.audioText!,
    }));

  const missingVocabs: MissingAudioVocab[] = [];
  for (const lesson of data.lessons) {
    for (const v of lesson.vocabJson) {
      if (!v.audioUrl || v.audioUrl.trim().length === 0) {
        missingVocabs.push({
          targetType: "vocab",
          id: `v:${lesson.id}:${v.id}`,
          lessonId: lesson.id,
          vocabId: v.id,
          label: `${v.japanese} (${v.meaning}) · ${lesson.title}`,
          text: v.reading || v.japanese,
        });
      }
    }
  }

  const missingAudio: MissingAudioData = {
    missingQuestions,
    missingVocabs,
    totalMissing: missingQuestions.length + missingVocabs.length,
  };

  const tts = getAvailableTtsProviders();

  return (
    <AdminDashboardClient
      initialData={data}
      initialMissingAudio={missingAudio}
      adminName={session.name}
      storageMode={getStorageMode()}
      audioCapabilities={{
        gemini: tts.gemini,
        elevenlabs: tts.elevenlabs,
        storage: getAudioStorageProvider(),
      }}
    />
  );
}
