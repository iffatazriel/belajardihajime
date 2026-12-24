"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Compass, Loader2 } from "lucide-react";
import type { Question } from "@/types";
import { QuestionRenderer } from "@/components/ui/QuestionRenderer";

export default function PlacementPage() {
  const router = useRouter();
  const [step, setStep] = useState<"intro" | "test" | "result">("intro");
  const [dailyTarget, setDailyTarget] = useState(60);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    levelId: string;
    scorePercent: number;
    message: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/placement")
      .then((r) => r.json())
      .then((d) => setQuestions(d.questions || []))
      .catch(() => {});
  }, []);

  const handleStartFromZero = async () => {
    setLoading(true);
    const res = await fetch("/api/placement", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        startFromZero: true,
        dailyTargetMinutes: dailyTarget,
      }),
    });
    const data = await res.json();
    setResult(data);
    setStep("result");
    setLoading(false);
  };

  const handleSubmitTest = async () => {
    setLoading(true);
    const res = await fetch("/api/placement", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers, dailyTargetMinutes: dailyTarget }),
    });
    const data = await res.json();
    setResult(data);
    setStep("result");
    setLoading(false);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="rounded-3xl bg-white p-6 sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#be94f5]/25 px-3 py-1 text-xs font-bold text-[#151313]">
          <Compass className="h-3.5 w-3.5" /> Tes Penempatan (F02)
        </span>

        {step === "intro" && (
          <div className="mt-4 space-y-6">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#151313]">
                Tentukan Titik Awal Belajarmu
              </h1>
              <p className="mt-1.5 text-sm text-[#151313]/65">
                Baru mulai? Kamu bisa langsung mulai dari Level 0 (Hiragana &amp;
                Katakana). Sudah bisa baca kana? Ikut tes singkat 5 soal ini.
              </p>
            </div>

            <div>
              <label className="mb-2.5 block text-xs font-bold text-[#151313]">
                Target Belajar Harian
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {[30, 60, 120].map((min) => (
                  <button
                    key={min}
                    type="button"
                    onClick={() => setDailyTarget(min)}
                    className={`rounded-2xl py-3 text-center text-xs font-bold transition-all ${
                      dailyTarget === min
                        ? "bg-[#151313] text-[#fccc42]"
                        : "bg-[#f7f7f5] text-[#151313]/70 hover:bg-[#fccc42]/25"
                    }`}
                  >
                    {min} mnt / hari
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <button
                type="button"
                onClick={() => setStep("test")}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#ff5734] px-5 py-3 text-sm font-bold text-white hover:bg-[#e54726]"
              >
                Ikut Tes (5 Soal) <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleStartFromZero}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#f7f7f5] px-5 py-3 text-sm font-bold text-[#151313] hover:bg-[#fccc42]/35"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Mulai dari Nol (Level 0)"
                )}
              </button>
            </div>
          </div>
        )}

        {step === "test" && (
          <div className="mt-5 space-y-5">
            <h1 className="font-display text-xl font-bold text-[#151313]">
              Tes Penempatan Kana &amp; Dasar N5
            </h1>
            {questions.map((q, idx) => (
              <div
                key={q.id}
                className="rounded-2xl border border-[#151313]/8 bg-white p-4"
              >
                <p className="mb-2 text-xs font-bold text-[#151313]/45">
                  Soal {idx + 1} dari {questions.length}
                </p>
                <QuestionRenderer
                  question={q}
                  value={answers[q.id] || ""}
                  onChange={(v) =>
                    setAnswers((prev) => ({ ...prev, [q.id]: v }))
                  }
                />
              </div>
            ))}
            <button
              type="button"
              disabled={loading}
              onClick={handleSubmitTest}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#ff5734] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#e54726]"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Lihat Hasil Penempatan"
              )}
            </button>
          </div>
        )}

        {step === "result" && result && (
          <div className="mt-5 space-y-4 py-4 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
            <h1 className="font-display text-2xl font-bold text-[#151313]">
              Peta Belajarmu Siap!
            </h1>
            <p className="text-sm text-[#151313]/70">{result.message}</p>
            <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full bg-[#fccc42]/35 px-4 py-2 text-xs font-bold text-[#151313]">
              <span>
                Level Awal:{" "}
                {result.levelId === "level-n5"
                  ? "Level 1 · N5"
                  : "Level 0 · Dasar"}
              </span>
              <span>•</span>
              <span>Target: {dailyTarget} mnt/hari</span>
            </div>
            <div className="pt-3">
              <button
                type="button"
                onClick={() => {
                  router.push("/app");
                  router.refresh();
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#ff5734] px-6 py-3 text-sm font-bold text-white hover:bg-[#e54726]"
              >
                Buka Dashboard Harian <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
