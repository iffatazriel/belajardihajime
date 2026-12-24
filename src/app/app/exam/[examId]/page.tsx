import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { store } from "@/lib/store";
import { ExamRunner } from "@/components/app/ExamRunner";
import type { ExamKind } from "@/types";

export const dynamic = "force-dynamic";

export default async function ExamPage({
  params,
  searchParams,
}: {
  params: Promise<{ examId: string }>;
  searchParams: Promise<{ kind?: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { examId } = await params;
  const sp = await searchParams;
  const kind: ExamKind =
    (sp.kind as ExamKind) ||
    (examId === "tryout-n5"
      ? "tryout_n5"
      : examId.startsWith("level-")
        ? "level_exam"
        : "chapter_exam");

  const [chapter, level, cooldown] = await Promise.all([
    kind === "chapter_exam" ? store.getChapterById(examId) : Promise.resolve(null),
    kind === "level_exam" ? store.getLevelById(examId) : Promise.resolve(null),
    kind === "chapter_exam" || kind === "level_exam"
      ? store.getExamCooldownStatus(session.userId, kind, examId)
      : Promise.resolve(null),
  ]);

  const title =
    kind === "tryout_n5"
      ? "Try Out Simulasi JLPT N5"
      : kind === "level_exam"
        ? `Ujian Kelulusan ${level?.title || examId}`
        : chapter
          ? `Ujian ${chapter.title}`
          : "Ujian Evaluasi";

  const subtitle =
    kind === "tryout_n5"
      ? "Bagian Moji-Goi, Bunpou-Dokkai, dan Choukai (audio 1x putar)."
      : kind === "level_exam"
        ? examId === "level-0"
          ? "Syarat lulus minimal 90% dan minimal 50% tiap bagian untuk naik ke Level 1 · JLPT N5."
          : "Syarat lulus minimal 70% total dan minimal 50% tiap bagian untuk naik ke level berikutnya."
        : "Evaluasi pemahaman seluruh materi bab sebelum lanjut ke bab berikutnya.";

  return (
    <ExamRunner
      kind={kind}
      refId={examId}
      title={title}
      subtitle={subtitle}
      initialCooldown={cooldown}
    />
  );
}
