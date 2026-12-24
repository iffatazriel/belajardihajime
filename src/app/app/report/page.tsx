import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { store } from "@/lib/store";
import { ReportCharts } from "@/components/app/ReportCharts";
import { SKILL_LABELS, type SkillType } from "@/types";
import { formatDateId } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ReportPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const report = await store.getStudentReport(session.userId);
  if (!report) redirect("/login");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#151313] sm:text-3xl">
          Rapor Kemampuan
        </h1>
        <p className="mt-1 text-xs text-[#151313]/60 sm:text-sm">
          Pantau kesiapan ujianmu berdasarkan skor tiap kemampuan dan tren
          mingguan.
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-3xl bg-white p-5">
          <p className="text-xs font-semibold text-[#151313]/50">
            Pelajaran Selesai
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-[#151313]">
            {report.completedLessons}/{report.totalLessons}
          </p>
        </div>
        <div className="rounded-3xl bg-[#fccc42] p-5">
          <p className="text-xs font-bold text-[#151313]/70">Streak Saat Ini</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#151313]">
            {report.user.streakCount} hari
          </p>
        </div>
        <div className="rounded-3xl bg-[#be94f5]/30 p-5">
          <p className="text-xs font-bold text-[#151313]/70">Total Evaluasi</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#151313]">
            {report.attempts.length}x
          </p>
        </div>
        <div className="rounded-3xl bg-[#151313] p-5 text-white">
          <p className="text-xs font-semibold text-white/60">
            Item Review Aktif
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-[#ff5734]">
            {report.reviewQueueCount}
          </p>
        </div>
      </div>

      <ReportCharts skills={report.skills} weeklyTrend={report.weeklyTrend} />

      {/* Skill Details */}
      <div className="rounded-3xl bg-white p-6">
        <h2 className="font-display text-base font-bold text-[#151313]">
          Rincian per Kemampuan
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {report.skills.map((s) => (
            <div
              key={s.skill}
              className="flex items-center justify-between rounded-2xl bg-[#f7f7f5] px-4 py-3.5 text-xs"
            >
              <div>
                <p className="font-bold text-[#151313]">
                  {SKILL_LABELS[s.skill as SkillType] || s.skill}
                </p>
                <p className="text-[#151313]/55">
                  {s.total > 0
                    ? `${s.correct} benar dari ${s.total} soal`
                    : "Belum ada data ujian"}
                </p>
              </div>
              <span className="rounded-full bg-white px-3 py-1 font-display text-sm font-bold text-[#151313]">
                {s.percent}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Attempt History */}
      <div className="rounded-3xl bg-white p-6">
        <h2 className="font-display text-base font-bold text-[#151313]">
          Riwayat Ujian &amp; Kuis
        </h2>
        <div className="mt-3 divide-y divide-[#151313]/8">
          {report.attempts.length === 0 ? (
            <p className="py-3 text-xs text-[#151313]/45">Belum ada riwayat.</p>
          ) : (
            report.attempts.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between py-3 text-xs"
              >
                <div>
                  <p className="font-bold uppercase text-[#151313]">
                    {a.kind.replace("_", " ")} · {a.refId}
                  </p>
                  <p className="text-[#151313]/45">
                    {a.submittedAt ? formatDateId(a.submittedAt) : "-"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-display text-sm font-bold text-[#151313]">
                    {a.jlptScore ? `${a.jlptScore}/180` : `${a.scorePercent}%`}
                  </p>
                  <span
                    className={
                      a.passed
                        ? "rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800"
                        : "rounded-full bg-[#ff5734]/15 px-2 py-0.5 text-[10px] font-bold text-[#ff5734]"
                    }
                  >
                    {a.passed ? "Lulus" : "Remedial"}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
