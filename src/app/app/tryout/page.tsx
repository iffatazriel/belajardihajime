import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, Clock, FileCheck2, Headphones, Award } from "lucide-react";
import { getSession } from "@/lib/auth";
import { store } from "@/lib/store";
import { formatDateId } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function TryOutHubPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const myTryouts = await store.getUserTryoutHistory(session.userId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#151313] sm:text-3xl">
          Try Out JLPT N5
        </h1>
        <p className="mt-1 text-xs text-[#151313]/60 sm:text-sm">
          Simulasi format JLPT dengan estimasi skor 180 untuk mendiagnosis
          kesiapan ujianmu.
        </p>
      </div>

      {/* Main Try Out Card */}
      <div className="rounded-[2rem] bg-[#151313] p-6 text-white sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-block rounded-full bg-[#fccc42] px-3 py-1 text-xs font-bold text-[#151313]">
              Simulasi N5 · Skor Maks. 180
            </span>
            <h2 className="mt-3 font-display text-xl font-bold sm:text-2xl">
              Try Out Paket 1 — Moji-Goi, Bunpou-Dokkai &amp; Choukai
            </h2>
          </div>
          <Link
            href="/app/exam/tryout-n5?kind=tryout_n5"
            className="inline-flex items-center gap-2 rounded-full bg-[#ff5734] px-6 py-3 text-xs font-bold text-white hover:bg-[#e54726]"
          >
            Mulai Try Out <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-white/[0.06] p-4 text-xs">
            <Clock className="h-4 w-4 text-[#fccc42]" />
            <p className="mt-2 font-bold text-white">Timer Server 30 Menit</p>
            <p className="mt-0.5 text-white/60">
              Otomatis dikumpulkan saat waktu habis.
            </p>
          </div>
          <div className="rounded-2xl bg-white/[0.06] p-4 text-xs">
            <Headphones className="h-4 w-4 text-[#be94f5]" />
            <p className="mt-2 font-bold text-white">Choukai 1x Putar</p>
            <p className="mt-0.5 text-white/60">
              Meniru kondisi ruang ujian JLPT asli.
            </p>
          </div>
          <div className="rounded-2xl bg-white/[0.06] p-4 text-xs">
            <Award className="h-4 w-4 text-[#ff5734]" />
            <p className="mt-2 font-bold text-white">Diagnosis Kelemahan</p>
            <p className="mt-0.5 text-white/60">
              Skor per kemampuan &amp; soal salah masuk review.
            </p>
          </div>
        </div>
      </div>

      {/* Ujian Kelulusan Level */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col justify-between rounded-3xl bg-white p-6">
          <div>
            <span className="inline-block rounded-full bg-[#fccc42]/45 px-3 py-1 text-[11px] font-bold text-[#151313]">
              Level 0 → Level 1 (N5)
            </span>
            <h3 className="mt-3 font-display text-lg font-bold text-[#151313]">
              Ujian Kelulusan Level 0 (Dasar)
            </h3>
            <p className="mt-1 text-xs text-[#151313]/60">
              Syarat lulus minimal <strong>90%</strong> total &amp; minimal 50%
              tiap bagian. Jika gagal, remedial wajib selama 7 hari.
            </p>
          </div>
          <Link
            href="/app/exam/level-0?kind=level_exam"
            className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#151313] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#ff5734]"
          >
            Ikuti Ujian Level 0 <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="flex flex-col justify-between rounded-3xl bg-white p-6">
          <div>
            <span className="inline-block rounded-full bg-[#be94f5]/30 px-3 py-1 text-[11px] font-bold text-[#151313]">
              Level 1 (N5) → Level 2 (N4)
            </span>
            <h3 className="mt-3 font-display text-lg font-bold text-[#151313]">
              Ujian Kelulusan Level N5
            </h3>
            <p className="mt-1 text-xs text-[#151313]/60">
              Syarat lulus minimal <strong>70%</strong> total &amp; minimal 50%
              tiap bagian. Lulus otomatis menaikkan levelmu.
            </p>
          </div>
          <Link
            href="/app/exam/level-n5?kind=level_exam"
            className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#151313] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#ff5734]"
          >
            Ikuti Ujian Level N5 <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* History */}
      <div className="rounded-3xl bg-white p-6">
        <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#151313]">
          <FileCheck2 className="h-4 w-4 text-[#ff5734]" /> Riwayat Try Out
        </h3>
        {myTryouts.length === 0 ? (
          <p className="mt-3 text-xs text-[#151313]/55">
            Belum ada riwayat try out. Coba paket pertama di atas!
          </p>
        ) : (
          <div className="mt-3 divide-y divide-[#151313]/8">
            {myTryouts.map((att) => (
              <div
                key={att.id}
                className="flex items-center justify-between py-3.5 text-xs"
              >
                <div>
                  <p className="font-bold text-[#151313]">Try Out JLPT N5</p>
                  <p className="text-[#151313]/50">
                    {formatDateId(att.submittedAt!)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-display text-sm font-bold text-[#ff5734]">
                    {att.jlptScore ?? 0} / 180
                  </p>
                  <p className="text-[#151313]/55">{att.scorePercent}% benar</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
