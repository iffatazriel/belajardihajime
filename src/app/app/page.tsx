import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  CheckCircle2,
  Flame,
  PlayCircle,
  RotateCw,
  FileCheck2,
  Languages,
} from "lucide-react";
import { getSession } from "@/lib/auth";
import { store } from "@/lib/store";
import { computeCurriculumAccess } from "@/lib/curriculum";
import { formatDateId } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function StudentDashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const data = await store.getStudentDashboard(session.userId);
  if (!data) redirect("/login");

  if (!data.user.placementDone && session.role === "student") {
    redirect("/app/placement");
  }

  const { completedIds } = computeCurriculumAccess({
    chapters: data.chapters,
    lessons: data.lessons,
    progressList: data.progressList,
    currentLevelId: data.user.currentLevelId,
  });

  const totalLessons = data.lessons.length;
  const completedCount = completedIds.size;
  const overallPercent =
    totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const activeLevel =
    data.levels.find((l) => l.id === data.user.currentLevelId) || data.levels[0];

  return (
    <div className="space-y-6">
      {/* Dark Obsidian Hero Banner */}
      <div className="rounded-[2rem] bg-[#151313] p-6 text-white sm:p-7">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#be94f5]/20 px-3 py-1 text-[11px] font-bold text-[#be94f5]">
                {data.cohort ? data.cohort.name : "Peserta Reguler"}
              </span>
              <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-white/75">
                Target {data.user.dailyTargetMinutes} mnt/hari
              </span>
            </div>
            <h1 className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">
              Halo, {data.user.name}
            </h1>
            <p className="mt-1 text-xs text-white/60 sm:text-sm">
              Selesaikan review dan minimal 1 kuis hari ini untuk menjaga streak
              belajarmu.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5 rounded-2xl bg-[#fccc42] px-4 py-3 text-[#151313]">
              <Flame className="h-5 w-5 fill-[#ff5734] text-[#ff5734]" />
              <div>
                <span className="block font-display text-xl font-bold leading-none">
                  {data.user.streakCount}
                </span>
                <span className="text-[11px] font-bold">Hari Streak</span>
              </div>
            </div>
            <div className="rounded-2xl bg-white/10 px-4 py-3 text-right">
              <span className="block font-display text-xl font-bold leading-none text-white">
                {overallPercent}%
              </span>
              <span className="text-[11px] font-medium text-white/60">
                {completedCount}/{totalLessons} Materi
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tugas Hari Ini */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[#151313]">
            Tugas Hari Ini
          </h2>
          <Link
            href="/app/courses"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#ff5734] hover:underline"
          >
            Buka Semua Kursus <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {/* Card 1: Review Berulang */}
          <div className="flex flex-col justify-between rounded-3xl bg-white p-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#be94f5]/25 px-3 py-1 text-xs font-bold text-[#151313]">
                  <RotateCw className="h-3.5 w-3.5" /> 1. Review Berulang
                </span>
                <span className="rounded-full bg-[#ff5734]/12 px-2.5 py-0.5 text-xs font-bold text-[#ff5734]">
                  {data.dueReviewCount} jatuh tempo
                </span>
              </div>
              <p className="mt-4 font-display text-base font-bold text-[#151313]">
                {data.dueReviewCount > 0
                  ? `Ada ${data.dueReviewCount} soal menunggu diulang hari ini`
                  : "Semua jadwal review hari ini beres!"}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#151313]/60">
                Jeda otomatis 1, 3, 7, 14, dan 30 hari membantu mengunci hafalan
                kosakata &amp; pola kalimat.
              </p>
            </div>
            <Link
              href="/app/review"
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-[#151313] px-5 py-3 text-xs font-bold text-white transition-colors hover:bg-[#151313]/85"
            >
              {data.dueReviewCount > 0
                ? "Mulai Review Sekarang"
                : "Lihat Jadwal Review"}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Card 2: Pelajaran Hari Ini */}
          <div className="flex flex-col justify-between rounded-3xl bg-white p-6 ring-2 ring-[#ff5734]/25">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ff5734] px-3 py-1 text-xs font-bold text-white">
                  <PlayCircle className="h-3.5 w-3.5" /> 2. Pelajaran Hari Ini
                </span>
                <span className="rounded-full bg-[#fccc42]/35 px-2.5 py-0.5 text-xs font-bold text-[#151313]">
                  Lulus kuis ≥ 80%
                </span>
              </div>
              <p className="mt-4 font-display text-base font-bold text-[#151313]">
                {data.nextLesson?.title || "Pilih pelajaran di Kursus"}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#151313]/60">
                {data.nextLesson?.summary ||
                  "Video hemat kuota 10–15 menit, kosakata beraudio, latihan, dan kuis harian."}
              </p>
            </div>
            {data.nextLesson && (
              <Link
                href={`/app/learn/${data.nextLesson.id}`}
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-[#ff5734] px-5 py-3 text-xs font-bold text-white transition-colors hover:bg-[#e54726]"
              >
                Lanjut Belajar <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Active Level Summary + Quick Links */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Level Progress Card */}
        <div className="rounded-3xl bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="rounded-full bg-[#fccc42]/35 px-3 py-1 text-[11px] font-bold text-[#151313]">
                Level Aktif Saat Ini
              </span>
              <h2 className="mt-2 font-display text-lg font-bold text-[#151313]">
                {activeLevel?.title}
              </h2>
              <p className="text-xs text-[#151313]/60">
                {activeLevel?.description}
              </p>
            </div>
            <Link
              href="/app/courses"
              className="shrink-0 rounded-full bg-[#f7f7f5] px-4 py-2 text-xs font-bold text-[#151313] hover:bg-[#be94f5]/25"
            >
              Peta Bab →
            </Link>
          </div>

          <div className="mt-5 space-y-2.5">
            {data.chapters
              .filter((c) => c.levelId === activeLevel?.id)
              .map((ch) => {
                const chLessons = data.lessons.filter(
                  (l) => l.chapterId === ch.id
                );
                const chDone = chLessons.filter((l) =>
                  completedIds.has(l.id)
                ).length;
                const firstLesson = chLessons[0];
                return (
                  <div
                    key={ch.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#f7f7f5] px-4 py-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      {chDone === chLessons.length && chLessons.length > 0 ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <BookOpen className="h-4 w-4 text-[#ff5734]" />
                      )}
                      <div>
                        <p className="font-bold text-[#151313]">{ch.title}</p>
                        <p className="text-[11px] text-[#151313]/55">
                          {chDone}/{chLessons.length} pelajaran selesai
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {firstLesson && (
                        <Link
                          href={`/app/learn/${firstLesson.id}`}
                          className="rounded-full bg-white px-3 py-1.5 font-bold text-[#151313] hover:bg-[#151313] hover:text-white"
                        >
                          Buka
                        </Link>
                      )}
                      <Link
                        href={`/app/exam/${ch.id}?kind=chapter_exam`}
                        className="rounded-full bg-[#fccc42]/45 px-3 py-1.5 font-bold text-[#151313] hover:bg-[#fccc42]"
                      >
                        Ujian Bab
                      </Link>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Announcements + Try Out Shortcut */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-3xl bg-white p-5">
            <div className="flex items-center gap-2 font-display text-sm font-bold text-[#151313]">
              <Bell className="h-4 w-4 text-[#ff5734]" /> Pengumuman Pengelola
            </div>
            {data.announcements.length === 0 ? (
              <p className="mt-3 text-xs text-[#151313]/50">
                Belum ada pengumuman baru.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-[#151313]/8">
                {data.announcements.slice(0, 3).map((ann) => (
                  <div key={ann.id} className="py-3 first:pt-1 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-[#151313]">
                        {ann.title}
                      </p>
                      <span className="shrink-0 text-[10px] font-semibold text-[#151313]/45">
                        {formatDateId(ann.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#151313]/65">
                      {ann.body}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/app/kana"
            className="flex items-center justify-between rounded-3xl bg-[#fccc42] p-5 transition-transform hover:scale-[1.01]"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#151313]">
                <Languages className="h-4 w-4 text-[#151313]" /> Studio Hiragana
                &amp; Katakana
              </span>
              <p className="mt-1 text-xs text-[#151313]/75">
                Belajar 46 huruf dari nol dengan audio, kanvas tulis &amp; drill.
              </p>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#151313] text-white">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </Link>

          <Link
            href="/app/tryout"
            className="flex items-center justify-between rounded-3xl bg-[#be94f5]/25 p-5 transition-colors hover:bg-[#be94f5]/35"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#151313]">
                <FileCheck2 className="h-4 w-4 text-[#151313]" /> Simulasi JLPT
                N5
              </span>
              <p className="mt-1 text-xs text-[#151313]/70">
                Cek estimasi skor 180 &amp; diagnosis kelemahanmu.
              </p>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#151313] text-white">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
