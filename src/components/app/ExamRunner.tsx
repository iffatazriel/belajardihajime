"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  CloudOff,
  CloudUpload,
  Lock,
  Loader2,
  Play,
  RotateCw,
} from "lucide-react";
import {
  SKILL_LABELS,
  type ExamAttempt,
  type ExamKind,
  type Question,
  type SkillType,
} from "@/types";
import { QuestionRenderer } from "@/components/ui/QuestionRenderer";
import {
  formatRemainingDuration,
  type ExamCooldownInfo,
} from "@/lib/exam-rules";
import { cn, formatSeconds } from "@/lib/utils";

interface ExamRunnerProps {
  kind: ExamKind;
  refId: string;
  title: string;
  subtitle: string;
  initialCooldown?: ExamCooldownInfo | null;
}

export function ExamRunner({
  kind,
  refId,
  title,
  subtitle,
  initialCooldown = null,
}: ExamRunnerProps) {
  const [cooldown, setCooldown] = useState<ExamCooldownInfo | null>(
    initialCooldown
  );
  const [startError, setStartError] = useState("");
  const [attempt, setAttempt] = useState<ExamAttempt | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [audioPlayed, setAudioPlayed] = useState<string[]>([]);
  const [remainingSec, setRemainingSec] = useState<number>(0);
  const [syncState, setSyncState] = useState<"saved" | "saving" | "offline">(
    "saved"
  );
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    attempt: ExamAttempt;
    questions: Question[];
    graded: {
      scorePercent: number;
      jlptScore: number;
      correctCount: number;
      total: number;
      wrongQuestionIds: string[];
      skillBreakdown: Record<string, { correct: number; total: number }>;
    };
    passThreshold: number;
    failedSections?: SkillType[];
    weakSkills?: SkillType[];
    promotedToLevelId?: string | null;
    cooldownHours?: number;
  } | null>(null);

  const storageKey = `nihongo_exam_draft_${kind}_${refId}`;

  const startExam = async () => {
    setStarting(true);
    setStartError("");
    try {
      const res = await fetch("/api/exams/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, refId }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.cooldown) setCooldown(data.cooldown);
        setStartError(data.error || "Tidak dapat memulai ujian.");
        return;
      }

      setAttempt(data.attempt);
      setQuestions(data.questions || []);

      try {
        const cached = localStorage.getItem(storageKey);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed.answers) setAnswers(parsed.answers);
        }
      } catch {}

      const expMs = new Date(data.attempt.expiresAt).getTime();
      setRemainingSec(Math.max(0, Math.floor((expMs - Date.now()) / 1000)));
    } finally {
      setStarting(false);
    }
  };

  const handleSubmit = useCallback(async () => {
    if (!attempt || submitting || result) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/exams/${attempt.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();
      setResult(data);
      try {
        localStorage.removeItem(storageKey);
      } catch {}
    } finally {
      setSubmitting(false);
    }
  }, [attempt, answers, submitting, result, storageKey]);

  useEffect(() => {
    if (!attempt || result) return;
    const iv = setInterval(() => {
      const expMs = new Date(attempt.expiresAt).getTime();
      const left = Math.max(0, Math.floor((expMs - Date.now()) / 1000));
      setRemainingSec(left);
      if (left <= 0) {
        clearInterval(iv);
        handleSubmit();
      }
    }, 1000);
    return () => clearInterval(iv);
  }, [attempt, result, handleSubmit]);

  const updateAnswer = (qId: string, value: string) => {
    const next = { ...answers, [qId]: value };
    setAnswers(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify({ answers: next }));
    } catch {}

    if (attempt) {
      setSyncState("saving");
      fetch(`/api/exams/${attempt.id}/autosave`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: { [qId]: value } }),
      })
        .then((r) => setSyncState(r.ok ? "saved" : "offline"))
        .catch(() => setSyncState("offline"));
    }
  };

  const markAudioPlayed = (qId: string) => {
    const next = Array.from(new Set([...audioPlayed, qId]));
    setAudioPlayed(next);
    if (attempt) {
      fetch(`/api/exams/${attempt.id}/autosave`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: {}, audioPlayed: [qId] }),
      }).catch(() => {});
    }
  };

  const isTryout = kind === "tryout_n5";
  const isLevelExam = kind === "level_exam";

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        href={isTryout ? "/app/tryout" : "/app/courses"}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#151313]/60 hover:text-[#151313]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Kembali
      </Link>

      {/* Cooldown & Remedial Lock Screen */}
      {!attempt && cooldown?.blocked && (
        <div className="rounded-3xl bg-white p-6 sm:p-8 space-y-5">
          <div className="flex items-start gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#fccc42] text-[#151313]">
              <Lock className="h-6 w-6" />
            </span>
            <div>
              <span className="inline-block rounded-full bg-[#ff5734]/15 px-3 py-0.5 text-[11px] font-bold text-[#ff5734]">
                Masa Remedial Wajib ({cooldown.cooldownHours === 24 ? "24 Jam" : "7 Hari"})
              </span>
              <h1 className="mt-1.5 font-display text-xl font-bold text-[#151313]">
                {title}
              </h1>
              <p className="mt-1 text-xs text-[#151313]/65">
                Percobaan terakhirmu belum memenuhi syarat lulus (skor:{" "}
                <strong>{cooldown.lastScorePercent ?? 0}%</strong>). Kamu bisa
                mengulang ujian ini dalam{" "}
                <strong>{formatRemainingDuration(cooldown.remainingMs)}</strong>.
              </p>
            </div>
          </div>

          {cooldown.weakSkills.length > 0 && (
            <div className="rounded-2xl bg-[#f7f7f5] p-5 space-y-2.5">
              <p className="text-xs font-bold text-[#151313]">
                Topik Lemah yang Perlu Dipelajari Ulang (Remedial):
              </p>
              <div className="flex flex-wrap gap-2">
                {cooldown.weakSkills.map((sk) => (
                  <span
                    key={sk}
                    className="rounded-full bg-[#be94f5]/30 px-3 py-1 text-xs font-bold text-[#151313]"
                  >
                    {SKILL_LABELS[sk] || sk}
                  </span>
                ))}
              </div>
              <p className="text-[11px] text-[#151313]/60">
                Semua soal yang salah sudah otomatis masuk ke antrean Review
                Berulang. Kerjakan review &amp; ulangi materi terkait selama
                masa remedial.
              </p>
            </div>
          )}

          <div className="flex flex-wrap gap-2.5 pt-1">
            <Link
              href="/app/review"
              className="inline-flex items-center gap-2 rounded-full bg-[#ff5734] px-5 py-3 text-xs font-bold text-white hover:bg-[#e54726]"
            >
              <RotateCw className="h-3.5 w-3.5" /> Kerjakan Review Remedial
            </Link>
            <Link
              href={refId === "level-0" ? "/app/kana" : "/app/courses"}
              className="inline-flex items-center gap-2 rounded-full bg-[#151313] px-5 py-3 text-xs font-bold text-white"
            >
              Pelajari Ulang Materi <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Pre-start */}
      {!attempt && !cooldown?.blocked && (
        <div className="rounded-3xl bg-white p-6 sm:p-8 space-y-5">
          <div>
            <span className="inline-block rounded-full bg-[#be94f5]/25 px-3 py-1 text-xs font-bold text-[#151313]">
              {isTryout
                ? "Try Out Format JLPT (F09)"
                : isLevelExam
                  ? "Ujian Kelulusan Level"
                  : "Ujian Bab Berwaktu (F08)"}
            </span>
            <h1 className="mt-3 font-display text-2xl font-bold text-[#151313]">
              {title}
            </h1>
            <p className="mt-1 text-xs text-[#151313]/60">{subtitle}</p>
          </div>

          <ul className="space-y-2 rounded-2xl bg-[#f7f7f5] p-5 text-xs text-[#151313]/75">
            <li>• Urutan soal diacak otomatis setiap percobaan.</li>
            <li>
              • Timer dihitung langsung di server (anti-manipulasi jam
              perangkat).
            </li>
            <li>
              • Jawaban tersimpan otomatis secara lokal &amp; ke server saat
              sinyal putus.
            </li>
            {isTryout ? (
              <li>
                • Format skor perkiraan JLPT (total 180) · Audio Choukai hanya
                diputar <strong>1 kali</strong>.
              </li>
            ) : isLevelExam ? (
              <li>
                • Syarat lulus:{" "}
                <strong>
                  {refId === "level-0" ? "≥ 90%" : "≥ 70%"} total dan minimal
                  50% tiap bagian
                </strong>
                . Jika belum lulus, remedial wajib dan dapat diulang setelah{" "}
                <strong>7 hari</strong>.
              </li>
            ) : (
              <li>
                • Syarat lulus minimal <strong>75%</strong>. Jika belum lulus,
                pelajari topik lemah lalu ulang setelah <strong>24 jam</strong>.
              </li>
            )}
          </ul>

          {startError && (
            <p className="rounded-xl bg-[#ff5734]/12 px-4 py-2.5 text-xs font-semibold text-[#ff5734]">
              {startError}
            </p>
          )}

          <button
            type="button"
            disabled={starting}
            onClick={startExam}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#ff5734] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#e54726]"
          >
            {starting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <Play className="h-4 w-4" /> Mulai Sekarang
              </>
            )}
          </button>
        </div>
      )}

      {/* Active Exam */}
      {attempt && !result && (
        <>
          <div className="sticky top-4 z-20 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#151313] px-5 py-3.5 text-white shadow-lg">
            <div className="flex items-center gap-2.5">
              <Clock
                className={cn(
                  "h-4 w-4",
                  remainingSec < 120
                    ? "text-[#ff5734] animate-pulse"
                    : "text-[#fccc42]"
                )}
              />
              <span className="font-display text-base font-bold tabular-nums">
                {formatSeconds(remainingSec)}
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-white/75">
                {Object.keys(answers).length}/{questions.length} terjawab
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold">
              {syncState === "offline" ? (
                <span className="inline-flex items-center gap-1 text-[#fccc42]">
                  <CloudOff className="h-3.5 w-3.5" /> Tersimpan lokal
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[#be94f5]">
                  <CloudUpload className="h-3.5 w-3.5" />{" "}
                  {syncState === "saving" ? "Menyimpan..." : "Auto-save aktif"}
                </span>
              )}
            </div>
          </div>

          <div className="space-y-4">
            {questions.map((q, idx) => (
              <div key={q.id} className="rounded-3xl bg-white p-5 sm:p-6">
                <p className="mb-2 text-xs font-bold text-[#151313]/45">
                  Soal {idx + 1} dari {questions.length}
                </p>
                <QuestionRenderer
                  question={q}
                  value={answers[q.id] || ""}
                  onChange={(v) => updateAnswer(q.id, v)}
                  playOnceAudio={isTryout && q.type === "choukai"}
                  audioAlreadyPlayed={audioPlayed.includes(q.id)}
                  onAudioPlayed={() => markAudioPlayed(q.id)}
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
            className="w-full rounded-full bg-[#ff5734] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#e54726]"
          >
            {submitting ? "Memproses Nilai..." : "Selesai & Kumpulkan Jawaban"}
          </button>
        </>
      )}

      {/* Result & Pembahasan */}
      {result && (
        <div className="space-y-5">
          <div className="rounded-3xl bg-[#151313] p-7 text-center text-white space-y-3">
            {result.attempt.passed ? (
              <CheckCircle2 className="mx-auto h-12 w-12 text-[#fccc42]" />
            ) : (
              <AlertTriangle className="mx-auto h-12 w-12 text-[#ff5734]" />
            )}

            {result.promotedToLevelId && (
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#fccc42] px-4 py-1 text-xs font-bold text-[#151313]">
                <Award className="h-4 w-4" />
                Selamat! Kamu naik ke{" "}
                {result.promotedToLevelId === "level-n5"
                  ? "Level 1 · JLPT N5"
                  : "Level 2 · JLPT N4"}
              </div>
            )}

            <h2 className="font-display text-2xl font-bold">
              {isTryout
                ? `Perkiraan Skor JLPT: ${result.graded.jlptScore} / 180`
                : `Skor: ${result.graded.scorePercent}% (${result.attempt.passed ? "LULUS" : "REMEDIAL"})`}
            </h2>
            <p className="text-xs text-white/65">
              Benar {result.graded.correctCount} dari {result.graded.total} soal.
              {isTryout &&
                " Skor ini adalah perkiraan diagnosis, bukan skala resmi JLPT."}
            </p>

            {/* Section failure / remedial cooldown notice */}
            {!result.attempt.passed && !isTryout && (
              <div className="mx-auto max-w-md rounded-2xl bg-white/8 p-4 text-left text-xs space-y-1.5">
                {result.failedSections && result.failedSections.length > 0 && (
                  <p className="font-semibold text-[#fccc42]">
                    Bagian di bawah batas minimal 50%:{" "}
                    {result.failedSections
                      .map((s) => SKILL_LABELS[s] || s)
                      .join(", ")}
                  </p>
                )}
                {result.weakSkills && result.weakSkills.length > 0 && (
                  <p className="text-white/80">
                    Topik remedial:{" "}
                    <strong>
                      {result.weakSkills
                        .map((s) => SKILL_LABELS[s] || s)
                        .join(", ")}
                    </strong>
                  </p>
                )}
                {result.cooldownHours ? (
                  <p className="text-white/65">
                    Ujian ini dapat diulang kembali setelah{" "}
                    <strong>
                      {result.cooldownHours === 24 ? "24 jam" : "7 hari"}
                    </strong>
                    . Soal salah otomatis masuk ke antrean Review.
                  </p>
                ) : null}
              </div>
            )}

            <div className="mx-auto grid max-w-md gap-2 pt-3 text-left">
              {Object.entries(result.graded.skillBreakdown).map(
                ([skill, stat]) => {
                  const pct = Math.round((stat.correct / stat.total) * 100);
                  return (
                    <div
                      key={skill}
                      className="flex items-center justify-between rounded-2xl bg-white/8 px-4 py-2.5 text-xs"
                    >
                      <span className="font-semibold text-white/85">
                        {SKILL_LABELS[skill as SkillType] || skill}
                      </span>
                      <span
                        className={cn(
                          "font-bold",
                          pct >= 70 ? "text-[#fccc42]" : "text-[#ff5734]"
                        )}
                      >
                        {stat.correct}/{stat.total} ({pct}%)
                      </span>
                    </div>
                  );
                }
              )}
            </div>

            <div className="flex flex-wrap justify-center gap-2.5 pt-4">
              <Link
                href="/app/report"
                className="rounded-full bg-[#ff5734] px-5 py-2.5 text-xs font-bold text-white"
              >
                Lihat Rapor Lengkap
              </Link>
              <Link
                href="/app/courses"
                className="rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#151313]"
              >
                Kembali ke Kursus
              </Link>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-base font-bold text-[#151313]">
              Pembahasan Soal
            </h3>
            {result.questions.map((q, idx) => {
              const wrong = result.graded.wrongQuestionIds.includes(q.id);
              return (
                <div key={q.id} className="rounded-3xl bg-white p-5">
                  <p className="mb-2 text-xs font-bold text-[#151313]/45">
                    Soal {idx + 1}
                  </p>
                  <QuestionRenderer
                    question={q}
                    value={result.attempt.answersJson[q.id] || ""}
                    onChange={() => {}}
                    disabled
                    showFeedback={{
                      isCorrect: !wrong,
                      correctAnswer: q.payloadJson.correctAnswer,
                      explanation: q.explanation,
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
