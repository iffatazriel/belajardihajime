"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Gauge,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Youtube,
} from "lucide-react";
import type { Chapter, Lesson, LessonProgress, Level, Question } from "@/types";
import { AudioPlayButton } from "@/components/ui/AudioPlayButton";
import { QuestionRenderer } from "@/components/ui/QuestionRenderer";
import { cn, formatSeconds } from "@/lib/utils";

interface YTPlayerInstance {
  getCurrentTime?: () => number;
  setPlaybackRate?: (rate: number) => void;
  destroy?: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        options: Record<string, unknown>
      ) => YTPlayerInstance;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface LessonWorkspaceProps {
  lesson: Lesson;
  chapter: Chapter | null;
  level: Level | null;
  progress: LessonProgress | null;
  questions: Question[];
  nextLesson: Lesson | null;
  youtubeVideoId: string | null;
}

export function LessonWorkspace({
  lesson,
  chapter,
  level,
  progress,
  questions,
  nextLesson,
  youtubeVideoId,
}: LessonWorkspaceProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"video" | "vocab" | "grammar" | "quiz">(
    "video"
  );

  // Video player state (F04: speed, resume lastWatchedSec)
  const [speed, setSpeed] = useState<number>(1);
  const [playing, setPlaying] = useState(false);
  const [currentSec, setCurrentSec] = useState(progress?.lastWatchedSec || 0);
  const savedSecRef = useRef(progress?.lastWatchedSec || 0);
  const ytContainerRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);

  const persistWatchPosition = useCallback(
    (sec: number) => {
      const floored = Math.max(0, Math.floor(sec));
      if (Math.abs(floored - savedSecRef.current) < 5) return;
      savedSecRef.current = floored;
      fetch(`/api/lessons/${lesson.id}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lastWatchedSec: floored }),
      }).catch(() => {});
    },
    [lesson.id]
  );

  // Initialize YouTube IFrame Player API when youtubeVideoId is configured
  useEffect(() => {
    if (!youtubeVideoId || tab !== "video" || !ytContainerRef.current) return;

    let cancelled = false;
    let pollIv: ReturnType<typeof setInterval> | null = null;

    const mountPlayer = () => {
      if (cancelled || !ytContainerRef.current || !window.YT?.Player) return;
      ytContainerRef.current.innerHTML = "";
      const holder = document.createElement("div");
      ytContainerRef.current.appendChild(holder);

      ytPlayerRef.current = new window.YT.Player(holder, {
        videoId: youtubeVideoId,
        host: "https://www.youtube-nocookie.com",
        width: "100%",
        height: "100%",
        playerVars: {
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          start: Math.max(0, Math.floor(savedSecRef.current)),
        },
        events: {
          onStateChange: (ev: { data: number }) => {
            // 1 = PLAYING, 2 = PAUSED, 0 = ENDED
            if (ev.data === 2 || ev.data === 0) {
              const t = ytPlayerRef.current?.getCurrentTime?.();
              if (typeof t === "number") {
                setCurrentSec(t);
                persistWatchPosition(t);
              }
            }
          },
        },
      });

      pollIv = setInterval(() => {
        const t = ytPlayerRef.current?.getCurrentTime?.();
        if (typeof t === "number" && t > 0) {
          setCurrentSec(t);
          persistWatchPosition(t);
        }
      }, 10000);
    };

    if (window.YT?.Player) {
      mountPlayer();
    } else {
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevReady?.();
        mountPlayer();
      };
      if (
        !document.querySelector(
          'script[src="https://www.youtube.com/iframe_api"]'
        )
      ) {
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        document.head.appendChild(tag);
      }
    }

    return () => {
      cancelled = true;
      if (pollIv) clearInterval(pollIv);
      const t = ytPlayerRef.current?.getCurrentTime?.();
      if (typeof t === "number") persistWatchPosition(t);
      ytPlayerRef.current?.destroy?.();
      ytPlayerRef.current = null;
    };
  }, [youtubeVideoId, tab, persistWatchPosition]);

  // Sync speed changes to YouTube player
  useEffect(() => {
    ytPlayerRef.current?.setPlaybackRate?.(speed);
  }, [speed]);

  // Simulated timer for preview player when YouTube URL hasn't been added yet
  useEffect(() => {
    if (!playing || youtubeVideoId) return;
    const iv = setInterval(() => {
      setCurrentSec((prev) => Math.min(lesson.videoDurationSec, prev + speed));
    }, 1000);
    return () => clearInterval(iv);
  }, [playing, speed, lesson.videoDurationSec, youtubeVideoId]);

  useEffect(() => {
    if (!youtubeVideoId) {
      persistWatchPosition(currentSec);
    }
  }, [currentSec, youtubeVideoId, persistWatchPosition]);

  // Daily Quiz state (F05 + F06)
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [quizQuestions, setQuizQuestions] = useState<Question[]>(questions);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [quizResult, setQuizResult] = useState<{
    scorePercent: number;
    passed: boolean;
    passThreshold: number;
    wrongIds: string[];
  } | null>(null);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);

  const startFreshQuiz = async () => {
    setQuizResult(null);
    setAnswers({});
    const res = await fetch("/api/exams/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "daily_quiz", refId: lesson.id }),
    });
    const data = await res.json();
    setAttemptId(data.attempt?.id || null);
    setQuizQuestions(data.questions || questions);
  };

  const handleSubmitQuiz = async () => {
    setSubmittingQuiz(true);
    try {
      let activeAttemptId = attemptId;
      if (!activeAttemptId) {
        const startRes = await fetch("/api/exams/start", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ kind: "daily_quiz", refId: lesson.id }),
        });
        const startData = await startRes.json();
        activeAttemptId = startData.attempt.id;
        setAttemptId(activeAttemptId);
      }

      const res = await fetch(`/api/exams/${activeAttemptId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();
      setQuizResult({
        scorePercent: data.graded.scorePercent,
        passed: data.attempt.passed,
        passThreshold: data.passThreshold,
        wrongIds: data.graded.wrongQuestionIds || [],
      });
      router.refresh();
    } finally {
      setSubmittingQuiz(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/app/courses"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#151313]/60 hover:text-[#151313]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Kursus
        </Link>
        <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#151313]/65">
          {level?.title} · {chapter?.title}
        </span>
      </div>

      {/* Lesson Header + Tabs */}
      <div className="rounded-3xl bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-xl font-bold text-[#151313] sm:text-2xl">
              {lesson.title}
            </h1>
            <p className="mt-1 text-xs text-[#151313]/60">{lesson.summary}</p>
          </div>
          {progress?.completed && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fccc42]/40 px-3.5 py-1 text-xs font-bold text-[#151313]">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" /> Lulus (
              {progress.bestQuizScore}%)
            </span>
          )}
        </div>

        {/* Pill Tabs */}
        <div className="mt-5 flex gap-2 overflow-x-auto border-t border-[#151313]/8 pt-4">
          {[
            { id: "video", label: "1. Video Materi" },
            { id: "vocab", label: `2. Kosakata (${lesson.vocabJson.length})` },
            {
              id: "grammar",
              label: `3. Pola Kalimat (${lesson.grammarJson.length})`,
            },
            { id: "quiz", label: `4. Latihan & Kuis (${questions.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={cn(
                "shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-all",
                tab === t.id
                  ? "bg-[#ff5734] text-white"
                  : "bg-[#f7f7f5] text-[#151313]/70 hover:bg-[#151313] hover:text-white"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab 1: Video Player (YouTube Embed + Auto-Resume F04) */}
      {tab === "video" && (
        <div
          key="tab-video"
          className="animate-tab-in rounded-3xl bg-white p-5 sm:p-6 space-y-4"
        >
          {youtubeVideoId ? (
            <div className="aspect-video w-full overflow-hidden rounded-2xl bg-[#151313]">
              <div ref={ytContainerRef} className="h-full w-full" />
            </div>
          ) : (
            <div className="relative flex aspect-video w-full flex-col justify-between overflow-hidden rounded-2xl bg-[#151313] p-5 text-white">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-semibold">
                  <Youtube className="h-3.5 w-3.5 text-[#ff5734]" />
                  YouTube Player · Adaptif 144p–720p
                </span>
                <span className="rounded-full bg-[#be94f5]/25 px-3 py-1 font-bold text-[#be94f5]">
                  {speed}x
                </span>
              </div>

              <div className="my-auto text-center space-y-2.5">
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#ff5734] text-white transition-transform hover:scale-105 active:scale-95"
                >
                  {playing ? (
                    <Pause className="h-7 w-7" />
                  ) : (
                    <Play className="h-7 w-7 ml-0.5" />
                  )}
                </button>
                <p className="font-display text-sm font-bold">{lesson.title}</p>
                <p className="text-[11px] text-white/55">
                  Video YouTube belum dihubungkan — tempel link YouTube pelajaran
                  ini lewat /admin → Kurikulum &amp; Video.
                </p>
              </div>

              <div className="space-y-2">
                <input
                  type="range"
                  min={0}
                  max={lesson.videoDurationSec}
                  value={Math.floor(currentSec)}
                  onChange={(e) => setCurrentSec(Number(e.target.value))}
                  className="w-full accent-[#ff5734]"
                />
                <div className="flex items-center justify-between text-[11px] text-white/70">
                  <span>
                    Posisi tersimpan: {formatSeconds(currentSec)} /{" "}
                    {formatSeconds(lesson.videoDurationSec)}
                  </span>
                  <span>Lanjut otomatis dari posisi terakhir</span>
                </div>
              </div>
            </div>
          )}

          {/* Speed & Resume Info Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#f7f7f5] p-3.5 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <Gauge className="h-4 w-4 text-[#151313]/55" />
              <span className="font-bold text-[#151313]/70">Kecepatan:</span>
              {[0.75, 1, 1.25, 1.5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSpeed(s)}
                  className={cn(
                    "rounded-full px-3 py-1 font-bold transition-colors",
                    speed === s
                      ? "bg-[#151313] text-white"
                      : "bg-white text-[#151313]/70 hover:bg-[#be94f5]/25"
                  )}
                >
                  {s}x
                </button>
              ))}
            </div>

            <span className="text-[11px] font-semibold text-[#151313]/55">
              Posisi tersimpan: <strong>{formatSeconds(currentSec)}</strong> ·
              Atur resolusi 360p di ikon gerigi video untuk hemat kuota 4G
            </span>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setTab("vocab")}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#151313] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#151313]/85"
            >
              Lanjut ke Kosakata <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Tab 2: Kosakata Beraudio */}
      {tab === "vocab" && (
        <div
          key="tab-vocab"
          className="animate-tab-in rounded-3xl bg-white p-5 sm:p-6 space-y-4"
        >
          <h2 className="font-display text-base font-bold text-[#151313]">
            Daftar Kosakata Beraudio
          </h2>
          {lesson.vocabJson.length === 0 ? (
            <p className="text-xs text-[#151313]/55">
              Belum ada kosakata pada pelajaran ini.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {lesson.vocabJson.map((v) => (
                <div
                  key={v.id}
                  className="flex items-center justify-between rounded-2xl bg-[#f7f7f5] p-4"
                >
                  <div>
                    <p className="text-lg font-bold text-[#151313]">
                      <ruby>
                        {v.japanese}
                        <rt>{v.reading !== v.japanese ? v.reading : ""}</rt>
                      </ruby>
                    </p>
                    <p className="text-xs text-[#151313]/55">{v.romaji}</p>
                    <p className="mt-1 text-sm font-bold text-[#ff5734]">
                      {v.meaning}
                    </p>
                  </div>
                  <AudioPlayButton
                    audioUrl={v.audioUrl}
                    fallbackText={v.reading || v.japanese}
                    label="Dengar"
                    size="sm"
                  />
                </div>
              ))}
            </div>
          )}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setTab("grammar")}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#151313] px-5 py-2.5 text-xs font-bold text-white"
            >
              Lanjut ke Pola Kalimat <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Tab 3: Pola Kalimat */}
      {tab === "grammar" && (
        <div
          key="tab-grammar"
          className="animate-tab-in rounded-3xl bg-white p-5 sm:p-6 space-y-4"
        >
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#151313]">
            <BookOpen className="h-4 w-4 text-[#ff5734]" /> Pola Kalimat Inti
          </h2>
          {lesson.grammarJson.length === 0 ? (
            <p className="text-xs text-[#151313]/55">
              Belum ada catatan pola kalimat.
            </p>
          ) : (
            <div className="space-y-4">
              {lesson.grammarJson.map((g) => (
                <div
                  key={g.id}
                  className="rounded-2xl bg-[#f7f7f5] p-5 space-y-2.5"
                >
                  <p className="font-display text-lg font-bold text-[#151313]">
                    {g.pattern}
                  </p>
                  <p className="inline-block rounded-full bg-[#fccc42]/40 px-3 py-0.5 text-xs font-bold text-[#151313]">
                    Arti: {g.meaning}
                  </p>
                  <p className="text-xs leading-relaxed text-[#151313]/75">
                    {g.explanation}
                  </p>
                  <div className="space-y-2 pt-2">
                    {g.examples.map((ex, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between gap-2 rounded-2xl bg-white px-4 py-3 text-xs"
                      >
                        <div>
                          <p className="font-bold text-[#151313]">{ex.jp}</p>
                          <p className="text-[#151313]/60">{ex.id}</p>
                        </div>
                        <AudioPlayButton
                          fallbackText={ex.jp}
                          label="Putar"
                          size="sm"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setTab("quiz")}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#ff5734] px-5 py-2.5 text-xs font-bold text-white"
            >
              Mulai Latihan &amp; Kuis <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Tab 4: Latihan & Kuis (F05 + F06) */}
      {tab === "quiz" && (
        <div
          key="tab-quiz"
          className="animate-tab-in rounded-3xl bg-white p-5 sm:p-6 space-y-5"
        >
          <div>
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#151313]">
              <ClipboardCheck className="h-4 w-4 text-[#ff5734]" /> Kuis
              Harian Pengunci Pelajaran
            </h2>
            <p className="mt-1 text-xs text-[#151313]/60">
              Syarat lulus minimal <strong>80%</strong> untuk membuka pelajaran
              berikutnya. Soal salah otomatis masuk antrean Review.
            </p>
          </div>

          {quizQuestions.length === 0 ? (
            <p className="text-xs text-[#151313]/55">
              Belum ada soal kuis untuk pelajaran ini.
            </p>
          ) : (
            <div className="space-y-4">
              {quizQuestions.map((q, idx) => {
                const isWrong = quizResult?.wrongIds.includes(q.id);
                return (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-[#151313]/8 bg-white p-4"
                  >
                    <p className="mb-2 text-xs font-bold text-[#151313]/45">
                      Soal {idx + 1} dari {quizQuestions.length}
                    </p>
                    <QuestionRenderer
                      question={q}
                      value={answers[q.id] || ""}
                      disabled={Boolean(quizResult)}
                      onChange={(val) =>
                        setAnswers((prev) => ({ ...prev, [q.id]: val }))
                      }
                      showFeedback={
                        quizResult
                          ? {
                              isCorrect: !isWrong,
                              correctAnswer: q.payloadJson.correctAnswer,
                              explanation: q.explanation,
                            }
                          : undefined
                      }
                    />
                  </div>
                );
              })}
            </div>
          )}

          {!quizResult ? (
            <button
              type="button"
              disabled={submittingQuiz || quizQuestions.length === 0}
              onClick={handleSubmitQuiz}
              className="w-full rounded-full bg-[#ff5734] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#e54726] disabled:opacity-50"
            >
              {submittingQuiz ? "Menilai..." : "Kumpulkan Kuis Harian"}
            </button>
          ) : (
            <div
              className={cn(
                "rounded-3xl p-6 text-center space-y-3",
                quizResult.passed
                  ? "bg-[#151313] text-white"
                  : "bg-[#fccc42]/25 text-[#151313]"
              )}
            >
              <Sparkles
                className={cn(
                  "mx-auto h-9 w-9",
                  quizResult.passed ? "text-[#fccc42]" : "text-[#ff5734]"
                )}
              />
              <p className="font-display text-xl font-bold">
                Skor Kuis: {quizResult.scorePercent}%{" "}
                {quizResult.passed ? "— LULUS!" : "— Belum Lulus"}
              </p>
              <p
                className={cn(
                  "text-xs",
                  quizResult.passed ? "text-white/70" : "text-[#151313]/75"
                )}
              >
                {quizResult.passed
                  ? "Pelajaran berikutnya sekarang terbuka di sidebar kursus!"
                  : `Syarat lulus adalah ${quizResult.passThreshold}%. Pelajari pembahasan lalu ulang dengan soal acak.`}
              </p>
              <div className="flex flex-wrap justify-center gap-2.5 pt-2">
                {!quizResult.passed && (
                  <button
                    type="button"
                    onClick={startFreshQuiz}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#ff5734] px-5 py-2.5 text-xs font-bold text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Ulang Kuis (Soal Acak)
                  </button>
                )}
                {quizResult.passed && nextLesson && (
                  <Link
                    href={`/app/learn/${nextLesson.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#fccc42] px-5 py-2.5 text-xs font-bold text-[#151313]"
                  >
                    Lanjut: {nextLesson.title}{" "}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
                <Link
                  href="/app/courses"
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold",
                    quizResult.passed
                      ? "bg-white/15 text-white"
                      : "bg-white text-[#151313]"
                  )}
                >
                  Ke Kursus
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
