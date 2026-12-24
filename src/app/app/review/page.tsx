"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, RotateCw, ArrowRight, CalendarClock } from "lucide-react";
import { REVIEW_INTERVAL_DAYS, type Question, type ReviewItem } from "@/types";
import { QuestionRenderer } from "@/components/ui/QuestionRenderer";

interface DueEntry {
  item: ReviewItem;
  question: Question;
}

export default function ReviewPage() {
  const [entries, setEntries] = useState<DueEntry[]>([]);
  const [upcomingCount, setUpcomingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    correctAnswer: string;
    explanation: string;
    nextStage?: number;
  } | null>(null);

  useEffect(() => {
    fetch("/api/review")
      .then((r) => r.json())
      .then((d) => {
        setEntries(d.items || []);
        setUpcomingCount(d.upcomingCount || 0);
        setIdx(0);
        setAnswer("");
        setFeedback(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const current = entries[idx];

  const handleCheck = async () => {
    if (!current || !answer.trim()) return;
    const res = await fetch("/api/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        reviewItemId: current.item.id,
        questionId: current.question.id,
        answer,
      }),
    });
    const data = await res.json();
    setFeedback({
      isCorrect: data.isCorrect,
      correctAnswer: data.correctAnswer,
      explanation: data.explanation,
      nextStage: data.item?.stage,
    });
  };

  const handleNext = () => {
    setAnswer("");
    setFeedback(null);
    setIdx((i) => i + 1);
  };

  if (loading) {
    return (
      <div className="rounded-3xl bg-white p-8 text-center text-sm text-[#151313]/55">
        Memuat jadwal review...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#151313]">
            Review Berulang
          </h1>
          <p className="text-xs text-[#151313]/60">
            Jeda otomatis: 1, 3, 7, 14, dan 30 hari dari soal yang pernah salah.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#be94f5]/25 px-3.5 py-1.5 text-xs font-bold text-[#151313]">
          <CalendarClock className="h-3.5 w-3.5" /> {upcomingCount} terjadwal
          nanti
        </span>
      </div>

      {!current ? (
        <div className="rounded-3xl bg-white p-10 text-center space-y-3">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
          <h2 className="font-display text-xl font-bold text-[#151313]">
            Review Hari Ini Selesai!
          </h2>
          <p className="text-xs text-[#151313]/60">
            Tidak ada lagi item review yang jatuh tempo saat ini. Lanjutkan ke
            pelajaran di Kursus atau coba Try Out.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-2">
            <Link
              href="/app/courses"
              className="inline-flex items-center gap-2 rounded-full bg-[#ff5734] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#e54726]"
            >
              Lanjut ke Kursus <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/app"
              className="inline-flex items-center gap-2 rounded-full bg-[#f7f7f5] px-5 py-2.5 text-xs font-bold text-[#151313]"
            >
              Beranda
            </Link>
          </div>
        </div>
      ) : (
        <div className="rounded-3xl bg-white p-6 space-y-5">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#151313] px-3 py-1 font-bold text-white">
              <RotateCw className="h-3.5 w-3.5 text-[#fccc42]" /> Item {idx + 1}{" "}
              / {entries.length}
            </span>
            <span className="rounded-full bg-[#fccc42]/35 px-3 py-1 font-bold text-[#151313]">
              Tahap jeda {REVIEW_INTERVAL_DAYS[current.item.stage] ?? 1} hari
            </span>
          </div>

          <QuestionRenderer
            question={current.question}
            value={answer}
            onChange={setAnswer}
            disabled={Boolean(feedback)}
            showFeedback={feedback || undefined}
          />

          <div className="flex items-center justify-between pt-2">
            {feedback && (
              <span className="text-xs font-medium text-[#151313]/65">
                Jadwal berikutnya:{" "}
                <strong className="text-[#151313]">
                  {REVIEW_INTERVAL_DAYS[feedback.nextStage ?? 0]} hari lagi
                </strong>
              </span>
            )}
            <div className="ml-auto">
              {!feedback ? (
                <button
                  type="button"
                  disabled={!answer.trim()}
                  onClick={handleCheck}
                  className="rounded-full bg-[#ff5734] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#e54726] disabled:opacity-50"
                >
                  Periksa Jawaban
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#151313] px-6 py-2.5 text-xs font-bold text-white"
                >
                  Lanjut <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
