import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Lock,
  PlayCircle,
  Languages,
  Award,
} from "lucide-react";
import { getSession } from "@/lib/auth";
import { store } from "@/lib/store";
import { computeCurriculumAccess } from "@/lib/curriculum";
import { CourseSidebar } from "@/components/app/CourseSidebar";

export const dynamic = "force-dynamic";

export default async function CoursesPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const data = await store.getStudentDashboard(session.userId);
  if (!data) redirect("/login");

  const { completedIds, unlockedIds } = computeCurriculumAccess({
    chapters: data.chapters,
    lessons: data.lessons,
    progressList: data.progressList,
    currentLevelId: data.user.currentLevelId,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#151313] sm:text-3xl">
            Kursus &amp; Kurikulum
          </h1>
          <p className="mt-1 text-xs text-[#151313]/60 sm:text-sm">
            Pilih bab atau pelajaran dari daftar materi di sidebar untuk mulai
            belajar.
          </p>
        </div>
        {data.nextLesson && (
          <Link
            href={`/app/learn/${data.nextLesson.id}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#ff5734] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#e54726]"
          >
            Lanjut Materi Terakhir <ArrowUpRight className="h-4 w-4" />
          </Link>
        )}
      </div>

      {/* Main Content + Collapsible Course Sidebar */}
      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <CourseSidebar
          levels={data.levels}
          chapters={data.chapters}
          lessons={data.lessons}
          progressList={data.progressList}
          unlockedLessonIds={Array.from(unlockedIds)}
          currentLevelId={data.user.currentLevelId}
        />

        <div className="min-w-0 flex-1 space-y-5">
          {/* Hiragana & Katakana Studio Promo Banner */}
          <Link
            href="/app/kana"
            className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#fccc42] p-5 transition-transform hover:scale-[1.005]"
          >
            <div className="flex items-center gap-3.5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#151313] font-display text-xl font-bold text-[#fccc42]">
                あ
              </span>
              <div>
                <p className="inline-flex items-center gap-1.5 font-display text-base font-bold text-[#151313]">
                  <Languages className="h-4 w-4" /> Belum Hafal Hiragana &amp;
                  Katakana?
                </p>
                <p className="text-xs text-[#151313]/75">
                  Buka Studio Kana — 46 huruf dasar + dakuten, audio, tips cara
                  ingat, kanvas tulis, dan drill cepat.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#151313] px-4 py-2 text-xs font-bold text-white">
              Buka Studio Kana <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          {data.levels.map((level) => {
            const levelChapters = data.chapters.filter(
              (c) => c.levelId === level.id
            );
            return (
              <div
                key={level.id}
                className="rounded-3xl bg-white p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#151313]/8 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-lg font-bold text-[#151313]">
                        {level.title}
                      </h2>
                      {data.user.currentLevelId === level.id && (
                        <span className="rounded-full bg-[#ff5734] px-2.5 py-0.5 text-[11px] font-bold text-white">
                          Level Aktif
                        </span>
                      )}
                      {!level.isMvp && (
                        <span className="rounded-full bg-[#be94f5]/25 px-2.5 py-0.5 text-[11px] font-bold text-[#151313]">
                          Segera Hadir
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[#151313]/60">
                      {level.description} · Estimasi {level.estimatedDuration} ·{" "}
                      {level.passRequirement}
                    </p>
                  </div>
                  {level.isMvp && (
                    <Link
                      href={`/app/exam/${level.id}?kind=level_exam`}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#151313] px-4 py-2 text-xs font-bold text-[#fccc42] hover:bg-[#ff5734] hover:text-white"
                    >
                      <Award className="h-3.5 w-3.5" /> Ujian Kelulusan Level
                    </Link>
                  )}
                </div>

                {levelChapters.length === 0 ? (
                  <p className="pt-4 text-xs text-[#151313]/45">
                    Kurikulum N4 akan dibuka setelah kamu menyelesaikan tahap
                    JLPT N5.
                  </p>
                ) : (
                  <div className="mt-4 space-y-4">
                    {levelChapters.map((chapter) => {
                      const chLessons = data.lessons.filter(
                        (l) => l.chapterId === chapter.id
                      );
                      const chDone = chLessons.filter((l) =>
                        completedIds.has(l.id)
                      ).length;

                      return (
                        <div
                          key={chapter.id}
                          className="rounded-2xl bg-[#f7f7f5] p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <h3 className="font-display text-sm font-bold text-[#151313]">
                                {chapter.title}
                              </h3>
                              <p className="mt-0.5 text-xs text-[#151313]/60">
                                {chapter.summary} ·{" "}
                                <strong>
                                  {chDone}/{chLessons.length}
                                </strong>{" "}
                                selesai
                              </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <Link
                                href={`/app/exam/${chapter.id}?kind=chapter_exam`}
                                className="inline-flex items-center gap-1 rounded-full bg-[#fccc42] px-3 py-1.5 text-xs font-bold text-[#151313] hover:brightness-95"
                              >
                                <BookOpen className="h-3.5 w-3.5" /> Ujian Bab
                              </Link>
                            </div>
                          </div>

                          <div className="mt-3 grid gap-2">
                            {chLessons.map((lesson) => {
                              const done = completedIds.has(lesson.id);
                              const unlocked = unlockedIds.has(lesson.id);
                              const prog = data.progressList.find(
                                (p) => p.lessonId === lesson.id
                              );

                              return unlocked ? (
                                <Link
                                  key={lesson.id}
                                  href={`/app/learn/${lesson.id}`}
                                  className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5 text-xs transition-all hover:ring-2 hover:ring-[#ff5734]/40"
                                >
                                  <span className="flex items-center gap-2.5 font-semibold text-[#151313]">
                                    {done ? (
                                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                                    ) : (
                                      <PlayCircle className="h-4 w-4 shrink-0 text-[#ff5734]" />
                                    )}
                                    {lesson.title}
                                  </span>
                                  <span className="shrink-0 font-bold text-[#151313]/50">
                                    {done
                                      ? `Kuis ${prog?.bestQuizScore ?? 100}%`
                                      : "Mulai →"}
                                  </span>
                                </Link>
                              ) : (
                                <div
                                  key={lesson.id}
                                  className="flex items-center justify-between rounded-xl bg-white/60 px-3.5 py-2.5 text-xs text-[#151313]/35"
                                >
                                  <span className="flex items-center gap-2.5">
                                    <Lock className="h-3.5 w-3.5 shrink-0" />
                                    {lesson.title}
                                  </span>
                                  <span>Terkunci</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
