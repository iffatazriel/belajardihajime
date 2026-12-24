"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Bell,
  BookOpen,
  FileQuestion,
  LayoutDashboard,
  LogOut,
  Plus,
  Trash2,
  Users,
  ExternalLink,
  Menu,
  X,
  Volume2,
  Sparkles,
  Upload,
  Copy,
  Loader2,
  Check,
  Zap,
  CheckCircle2,
  Square,
  MessageSquareText,
  Pencil,
  Save,
  Youtube,
} from "lucide-react";
import type {
  Announcement,
  Chapter,
  Cohort,
  ExamKind,
  FeedbackItem,
  Lesson,
  Level,
  Question,
  QuestionType,
  SkillType,
} from "@/types";
import { cn, formatDateId } from "@/lib/utils";

interface StudentSummary {
  id: string;
  name: string;
  email: string;
  cohortName: string;
  currentLevelId: string;
  streakCount: number;
  inactiveDays: number;
  failedChapterExams: number;
  completedLessons: number;
  isLagging: boolean;
  laggingReasons: string[];
}

export interface AdminOverviewData {
  stats: {
    totalStudents: number;
    laggingStudents: number;
    totalChapters: number;
    totalLessons: number;
    totalQuestions: number;
    activeCohorts: number;
  };
  students: StudentSummary[];
  cohorts: Cohort[];
  levels: Level[];
  chapters: Chapter[];
  lessons: Lesson[];
  questions: Question[];
  announcements: Announcement[];
  feedbacks?: FeedbackItem[];
}

const ADMIN_TABS = [
  { id: "overview", label: "Pantauan & Tertinggal", icon: LayoutDashboard },
  { id: "curriculum", label: "Kurikulum & Video", icon: BookOpen },
  { id: "questions", label: "Bank Soal", icon: FileQuestion },
  { id: "audio", label: "Studio Audio AI", icon: Volume2 },
  { id: "cohorts", label: "Angkatan & Peserta", icon: Users },
  { id: "announcements", label: "Pengumuman", icon: Bell },
  { id: "feedbacks", label: "Masukan Peserta", icon: MessageSquareText },
] as const;

export interface MissingAudioQuestion {
  targetType: "question";
  id: string;
  questionId: string;
  label: string;
  text: string;
}

export interface MissingAudioVocab {
  targetType: "vocab";
  id: string;
  lessonId: string;
  vocabId: string;
  label: string;
  text: string;
}

export interface MissingAudioData {
  missingQuestions: MissingAudioQuestion[];
  missingVocabs: MissingAudioVocab[];
  totalMissing: number;
}

export function AdminDashboardClient({
  initialData,
  initialMissingAudio = { missingQuestions: [], missingVocabs: [], totalMissing: 0 },
  adminName,
  storageMode = "local",
  audioCapabilities = { gemini: false, elevenlabs: false, storage: "local" },
}: {
  initialData: AdminOverviewData;
  initialMissingAudio?: MissingAudioData;
  adminName: string;
  storageMode?: "postgres" | "local";
  audioCapabilities?: {
    gemini: boolean;
    elevenlabs: boolean;
    storage: "supabase" | "r2" | "local";
  };
}) {
  const router = useRouter();
  const [data, setData] = useState<AdminOverviewData>(initialData);
  const [tab, setTab] = useState<(typeof ADMIN_TABS)[number]["id"]>("overview");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  // Forms
  const [chLevelId, setChLevelId] = useState("level-n5");
  const [chTitle, setChTitle] = useState("");
  const [chSummary, setChSummary] = useState("");

  const [lesChapterId, setLesChapterId] = useState(
    initialData.chapters[0]?.id || ""
  );
  const [lesTitle, setLesTitle] = useState("");
  const [lesSummary, setLesSummary] = useState("");
  const [lesVideoId, setLesVideoId] = useState("");

  // Curriculum inline editing states
  const [editingChapterId, setEditingChapterId] = useState<string | null>(null);
  const [editChTitle, setEditChTitle] = useState("");
  const [editChSummary, setEditChSummary] = useState("");

  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [editLesTitle, setEditLesTitle] = useState("");
  const [editLesSummary, setEditLesSummary] = useState("");
  const [editLesVideo, setEditLesVideo] = useState("");

  const [vJapanese, setVJapanese] = useState("");
  const [vReading, setVReading] = useState("");
  const [vRomaji, setVRomaji] = useState("");
  const [vMeaning, setVMeaning] = useState("");

  const [gPattern, setGPattern] = useState("");
  const [gMeaning, setGMeaning] = useState("");
  const [gExplanation, setGExplanation] = useState("");
  const [gExampleJp, setGExampleJp] = useState("");
  const [gExampleId, setGExampleId] = useState("");

  const openLessonEditor = (les: Lesson) => {
    setSelectedLessonId(les.id);
    setEditLesTitle(les.title);
    setEditLesSummary(les.summary);
    setEditLesVideo(les.bunnyVideoId || "");
  };

  const [qScope, setQScope] = useState<ExamKind>("daily_quiz");
  const [qType, setQType] = useState<QuestionType>("mcq");
  const [qSkill, setQSkill] = useState<SkillType>("vocab");
  const [qLessonId, setQLessonId] = useState(initialData.lessons[0]?.id || "");
  const [qPrompt, setQPrompt] = useState("");
  const [qOptions, setQOptions] = useState("");
  const [qCorrect, setQCorrect] = useState("");
  const [qExplanation, setQExplanation] = useState("");
  const [qAudioText, setQAudioText] = useState("");
  const [qAudioUrl, setQAudioUrl] = useState("");

  // AI Audio Studio states
  const [missingAudio, setMissingAudio] =
    useState<MissingAudioData>(initialMissingAudio);
  const [missingFilter, setMissingFilter] = useState<"all" | "question" | "vocab">("all");
  const [generatingItemId, setGeneratingItemId] = useState<string | null>(null);
  const [batchRunning, setBatchRunning] = useState(false);
  const [batchProgress, setBatchProgress] = useState({ done: 0, total: 0 });
  const batchAbortRef = useState<{ aborted: boolean }>(() => ({ aborted: false }))[0];

  const [audioText, setAudioText] = useState(
    "おはようございます。わたしはインドネシアからきました。"
  );
  const [audioProvider, setAudioProvider] = useState<"gemini" | "elevenlabs">(
    audioCapabilities.elevenlabs
      ? "elevenlabs"
      : audioCapabilities.gemini
        ? "gemini"
        : "elevenlabs"
  );
  const [geminiVoice, setGeminiVoice] = useState("Kore");
  const [audioBusy, setAudioBusy] = useState(false);
  const [audioError, setAudioError] = useState("");
  const [generatedAudios, setGeneratedAudios] = useState<
    Array<{ url: string; label: string; provider: string; storage: string }>
  >([]);
  const [copiedUrl, setCopiedUrl] = useState("");

  const refreshMissingAudio = async () => {
    const res = await fetch("/api/admin/audio/missing");
    if (res.ok) setMissingAudio(await res.json());
  };

  const generateMissingOne = async (
    item: MissingAudioQuestion | MissingAudioVocab
  ): Promise<boolean> => {
    setGeneratingItemId(item.id);
    setAudioError("");
    try {
      const res = await fetch("/api/admin/audio/missing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetType: item.targetType,
          questionId: item.targetType === "question" ? item.questionId : undefined,
          lessonId: item.targetType === "vocab" ? item.lessonId : undefined,
          vocabId: item.targetType === "vocab" ? item.vocabId : undefined,
          text: item.text,
          provider: audioProvider,
          voiceName: audioProvider === "gemini" ? geminiVoice : undefined,
        }),
      });
      const out = await res.json();
      if (!res.ok) {
        setAudioError(out.error || `Gagal generate audio untuk "${item.text}".`);
        return false;
      }

      setGeneratedAudios((prev) => [
        {
          url: out.url,
          label: `${item.text} (${item.targetType})`,
          provider: out.provider,
          storage: out.storage,
        },
        ...prev,
      ]);

      setMissingAudio((prev) => {
        const nextQ =
          item.targetType === "question"
            ? prev.missingQuestions.filter((q) => q.id !== item.id)
            : prev.missingQuestions;
        const nextV =
          item.targetType === "vocab"
            ? prev.missingVocabs.filter((v) => v.id !== item.id)
            : prev.missingVocabs;
        return {
          missingQuestions: nextQ,
          missingVocabs: nextV,
          totalMissing: nextQ.length + nextV.length,
        };
      });
      return true;
    } catch {
      setAudioError("Koneksi gagal saat generate audio.");
      return false;
    } finally {
      setGeneratingItemId(null);
    }
  };

  const handleBatchGenerateMissing = async () => {
    const targets: Array<MissingAudioQuestion | MissingAudioVocab> =
      missingFilter === "question"
        ? missingAudio.missingQuestions
        : missingFilter === "vocab"
          ? missingAudio.missingVocabs
          : [...missingAudio.missingQuestions, ...missingAudio.missingVocabs];

    if (targets.length === 0) return;
    batchAbortRef.aborted = false;
    setBatchRunning(true);
    setBatchProgress({ done: 0, total: targets.length });
    setAudioError("");

    let completed = 0;
    for (const item of targets) {
      if (batchAbortRef.aborted) break;
      const ok = await generateMissingOne(item);
      if (!ok) break;
      completed += 1;
      setBatchProgress({ done: completed, total: targets.length });
    }

    setBatchRunning(false);
    await refreshMissingAudio();
    if (completed > 0) {
      setStatusMsg(`${completed} audio berhasil dibuat dan disimpan ke database!`);
      setTimeout(() => setStatusMsg(""), 4000);
    }
  };

  const handleGenerateAudio = async (
    textToSpeak: string,
    provider: "gemini" | "elevenlabs",
    attachToQuestion = false
  ) => {
    if (!textToSpeak.trim()) return;
    setAudioBusy(true);
    setAudioError("");
    try {
      const res = await fetch("/api/admin/audio/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: textToSpeak,
          provider,
          voiceName: provider === "gemini" ? geminiVoice : undefined,
        }),
      });
      const out = await res.json();
      if (!res.ok) {
        setAudioError(out.error || "Gagal membuat audio AI.");
        return;
      }
      if (attachToQuestion) {
        setQAudioUrl(out.url);
      }
      setGeneratedAudios((prev) => [
        {
          url: out.url,
          label: textToSpeak.slice(0, 48),
          provider: out.provider,
          storage: out.storage,
        },
        ...prev,
      ]);
      setStatusMsg(`Audio berhasil dibuat (${out.provider} → ${out.storage}).`);
      setTimeout(() => setStatusMsg(""), 3500);
    } catch {
      setAudioError("Koneksi gagal saat membuat audio.");
    } finally {
      setAudioBusy(false);
    }
  };

  const handleUploadAudioFile = async (
    file: File,
    attachToQuestion = false
  ) => {
    setAudioBusy(true);
    setAudioError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/audio/upload", {
        method: "POST",
        body: fd,
      });
      const out = await res.json();
      if (!res.ok) {
        setAudioError(out.error || "Gagal upload file audio.");
        return;
      }
      if (attachToQuestion) {
        setQAudioUrl(out.url);
      }
      setGeneratedAudios((prev) => [
        {
          url: out.url,
          label: file.name,
          provider: "upload",
          storage: out.storage,
        },
        ...prev,
      ]);
      setStatusMsg(`File audio terunggah (${out.storage}).`);
      setTimeout(() => setStatusMsg(""), 3500);
    } catch {
      setAudioError("Koneksi gagal saat upload file.");
    } finally {
      setAudioBusy(false);
    }
  };

  const [cohName, setCohName] = useState("");
  const [cohLevel, setCohLevel] = useState("N5");

  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");
  const [annCohortId, setAnnCohortId] = useState("");

  const refreshData = async () => {
    const res = await fetch("/api/admin");
    if (res.ok) setData(await res.json());
  };

  const postAdmin = async (action: string, payload: Record<string, unknown>) => {
    setStatusMsg("");
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...payload }),
    });
    if (res.ok) {
      await refreshData();
      setStatusMsg("Perubahan berhasil disimpan.");
      setTimeout(() => setStatusMsg(""), 3000);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const laggingList = data.students.filter((s) => s.isLagging);

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#151313] px-4 py-5 text-white">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-1.5">
          <div className="flex items-center gap-2.5">
            <img
              src="/icon/ikon-hajime.svg"
              alt="Hajime"
              className="h-9 w-9 shrink-0"
            />
            <div>
              <span className="block font-display text-sm font-bold text-white">
                Hajime Admin
              </span>
              <span className="block text-[10px] text-white/45">
                {adminName}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="rounded-lg p-1.5 text-white/60 hover:bg-white/10 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="space-y-1">
          {ADMIN_TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id);
                  setDrawerOpen(false);
                }}
                className={cn(
                  "flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-xs font-semibold transition-all",
                  active
                    ? "bg-[#ff5734] text-white"
                    : "text-white/65 hover:bg-white/8 hover:text-white"
                )}
              >
                <span className="flex items-center gap-3">
                  <t.icon className="h-4 w-4" />
                  {t.label}
                </span>
                {t.id === "overview" && data.stats.laggingStudents > 0 && (
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-bold",
                      active
                        ? "bg-white text-[#ff5734]"
                        : "bg-[#fccc42] text-[#151313]"
                    )}
                  >
                    {data.stats.laggingStudents}
                  </span>
                )}
                {t.id === "audio" && missingAudio.totalMissing > 0 && (
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-bold",
                      active
                        ? "bg-white text-[#ff5734]"
                        : "bg-[#be94f5] text-[#151313]"
                    )}
                  >
                    {missingAudio.totalMissing}
                  </span>
                )}
                {t.id === "feedbacks" && (data.feedbacks?.length ?? 0) > 0 && (
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-bold",
                      active
                        ? "bg-white text-[#ff5734]"
                        : "bg-[#fccc42] text-[#151313]"
                    )}
                  >
                    {data.feedbacks?.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-white/10 pt-4">
        <div className="flex items-center justify-between rounded-2xl bg-white/[0.04] px-3.5 py-2 text-[11px]">
          <span className="text-white/50">Database</span>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 font-bold",
              storageMode === "postgres" ? "text-emerald-400" : "text-[#fccc42]"
            )}
          >
            <span
              className={cn(
                "h-2 w-2 rounded-full",
                storageMode === "postgres" ? "bg-emerald-400" : "bg-[#fccc42]"
              )}
            />
            {storageMode === "postgres" ? "PostgreSQL" : "Lokal JSON"}
          </span>
        </div>
        <Link
          href="/app"
          className="flex items-center gap-2.5 rounded-2xl bg-[#be94f5]/15 px-3.5 py-2.5 text-xs font-bold text-[#be94f5] hover:bg-[#be94f5]/25"
        >
          <ExternalLink className="h-4 w-4" /> Lihat Area Peserta (/app)
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-2xl bg-white/[0.06] px-3.5 py-2.5 text-xs font-semibold text-white/75 hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-4 w-4" /> Keluar
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f7f7f5] text-[#151313]">
      {/* Fixed Left Sidebar on Desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        {SidebarContent}
      </aside>

      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#151313]/8 bg-white px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="rounded-xl bg-[#f7f7f5] p-2 text-[#151313]"
          >
            <Menu className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-2">
            <img
              src="/icon/ikon-hajime.svg"
              alt="Hajime"
              className="h-7 w-7 shrink-0"
            />
            <span className="font-display text-sm font-bold text-[#151313]">
              Hajime Admin
            </span>
          </div>
        </div>
        <Link
          href="/app"
          className="rounded-full bg-[#151313] px-3 py-1.5 text-[11px] font-bold text-white"
        >
          /app
        </Link>
      </header>

      {/* Mobile Drawer (GPU slide-in) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="animate-fade-in fixed inset-0 bg-[#151313]/55"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="animate-drawer-left fixed inset-y-0 left-0 w-72 max-w-[85vw] shadow-2xl">
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="lg:pl-64">
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="font-display text-2xl font-bold text-[#151313]">
              {ADMIN_TABS.find((t) => t.id === tab)?.label}
            </h1>
            {statusMsg && (
              <span className="rounded-full bg-[#fccc42] px-4 py-1.5 text-xs font-bold text-[#151313]">
                {statusMsg}
              </span>
            )}
          </div>

          {/* TAB 1: OVERVIEW */}
          {tab === "overview" && (
            <div key="admin-overview" className="animate-tab-in space-y-6">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-3xl bg-white p-5">
                  <p className="text-xs font-semibold text-[#151313]/50">
                    Total Peserta
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-[#151313]">
                    {data.stats.totalStudents}
                  </p>
                </div>
                <div className="rounded-3xl bg-[#ff5734] p-5 text-white">
                  <p className="text-xs font-semibold text-white/80">
                    Peserta Tertinggal
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold">
                    {data.stats.laggingStudents}
                  </p>
                </div>
                <div className="rounded-3xl bg-[#be94f5]/30 p-5">
                  <p className="text-xs font-bold text-[#151313]/70">
                    Bab / Pelajaran
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-[#151313]">
                    {data.stats.totalChapters} / {data.stats.totalLessons}
                  </p>
                </div>
                <div className="rounded-3xl bg-[#fccc42] p-5">
                  <p className="text-xs font-bold text-[#151313]/70">
                    Bank Soal
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-[#151313]">
                    {data.stats.totalQuestions}
                  </p>
                </div>
              </div>

              <div className="rounded-3xl bg-white p-6">
                <div className="flex items-center gap-2 font-display text-base font-bold text-[#151313]">
                  <AlertTriangle className="h-4 w-4 text-[#ff5734]" />
                  Daftar Peserta Tertinggal (Deteksi Otomatis)
                </div>
                <p className="mt-1 text-xs text-[#151313]/55">
                  Kriteria PRD: tidak aktif ≥ 3 hari atau gagal ujian bab ≥ 2
                  kali.
                </p>

                {laggingList.length === 0 ? (
                  <p className="mt-4 text-xs font-semibold text-emerald-700">
                    Tidak ada peserta yang tertinggal saat ini.
                  </p>
                ) : (
                  <div className="mt-4 divide-y divide-[#151313]/8">
                    {laggingList.map((st) => (
                      <div
                        key={st.id}
                        className="flex flex-wrap items-center justify-between gap-2 py-3.5 text-xs"
                      >
                        <div>
                          <p className="font-bold text-[#151313]">{st.name}</p>
                          <p className="text-[#151313]/55">
                            {st.email} · {st.cohortName}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {st.laggingReasons.map((r) => (
                            <span
                              key={r}
                              className="rounded-full bg-[#ff5734]/15 px-3 py-1 text-[11px] font-bold text-[#ff5734]"
                            >
                              {r}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: CURRICULUM */}
          {tab === "curriculum" && (
            <div key="admin-curriculum" className="animate-tab-in grid gap-6 lg:grid-cols-2">
              <div className="rounded-3xl bg-white p-6 space-y-4">
                <h2 className="font-display text-base font-bold text-[#151313]">
                  Tambah Bab Baru
                </h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    postAdmin("create_chapter", {
                      data: {
                        levelId: chLevelId,
                        title: chTitle,
                        summary: chSummary,
                      },
                    });
                    setChTitle("");
                    setChSummary("");
                  }}
                  className="space-y-3 text-xs"
                >
                  <select
                    value={chLevelId}
                    onChange={(e) => setChLevelId(e.target.value)}
                    className="w-full rounded-2xl bg-[#f7f7f5] px-4 py-2.5 font-semibold"
                  >
                    {data.levels.map((lv) => (
                      <option key={lv.id} value={lv.id}>
                        {lv.title}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    value={chTitle}
                    onChange={(e) => setChTitle(e.target.value)}
                    placeholder="Judul Bab (misal: Bab 3 N5: Waktu & Kegiatan)"
                    className="w-full rounded-2xl bg-[#f7f7f5] px-4 py-2.5 outline-none focus:ring-2 focus:ring-[#ff5734]"
                  />
                  <input
                    required
                    value={chSummary}
                    onChange={(e) => setChSummary(e.target.value)}
                    placeholder="Ringkasan singkat materi bab"
                    className="w-full rounded-2xl bg-[#f7f7f5] px-4 py-2.5 outline-none focus:ring-2 focus:ring-[#ff5734]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#151313] px-5 py-2.5 font-bold text-white"
                  >
                    <Plus className="h-3.5 w-3.5" /> Simpan Bab
                  </button>
                </form>
              </div>

              <div className="rounded-3xl bg-white p-6 space-y-4">
                <h2 className="font-display text-base font-bold text-[#151313]">
                  Tambah Pelajaran &amp; Link Video YouTube
                </h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    postAdmin("create_lesson", {
                      data: {
                        chapterId: lesChapterId,
                        title: lesTitle,
                        summary: lesSummary,
                        bunnyVideoId: lesVideoId,
                      },
                    });
                    setLesTitle("");
                    setLesSummary("");
                    setLesVideoId("");
                  }}
                  className="space-y-3 text-xs"
                >
                  <select
                    value={lesChapterId}
                    onChange={(e) => setLesChapterId(e.target.value)}
                    className="w-full rounded-2xl bg-[#f7f7f5] px-4 py-2.5 font-semibold"
                  >
                    {data.chapters.map((ch) => (
                      <option key={ch.id} value={ch.id}>
                        {ch.title}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    value={lesTitle}
                    onChange={(e) => setLesTitle(e.target.value)}
                    placeholder="Judul Pelajaran"
                    className="w-full rounded-2xl bg-[#f7f7f5] px-4 py-2.5 outline-none focus:ring-2 focus:ring-[#ff5734]"
                  />
                  <input
                    required
                    value={lesSummary}
                    onChange={(e) => setLesSummary(e.target.value)}
                    placeholder="Deskripsi singkat pelajaran"
                    className="w-full rounded-2xl bg-[#f7f7f5] px-4 py-2.5 outline-none focus:ring-2 focus:ring-[#ff5734]"
                  />
                  <input
                    value={lesVideoId}
                    onChange={(e) => setLesVideoId(e.target.value)}
                    placeholder="Link YouTube (contoh: https://youtu.be/xxxx atau watch?v=xxxx)"
                    className="w-full rounded-2xl bg-[#f7f7f5] px-4 py-2.5 outline-none focus:ring-2 focus:ring-[#ff5734]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#ff5734] px-5 py-2.5 font-bold text-white"
                  >
                    <Plus className="h-3.5 w-3.5" /> Simpan Pelajaran
                  </button>
                </form>
              </div>

              <div className="lg:col-span-2 rounded-3xl bg-white p-6 space-y-4">
                <div>
                  <h3 className="font-display text-base font-bold text-[#151313]">
                    Kelola Bab, Video YouTube, Kosakata &amp; Pola Kalimat (
                    {data.chapters.length} Bab, {data.lessons.length} Pelajaran)
                  </h3>
                  <p className="text-xs text-[#151313]/55">
                    Klik <strong>Edit Materi</strong> pada pelajaran untuk
                    menempel link YouTube, menambah kosakata beraudio, atau pola
                    kalimat.
                  </p>
                </div>

                <div className="space-y-4">
                  {data.chapters.map((ch) => {
                    const isEditingCh = editingChapterId === ch.id;
                    const chLessons = data.lessons.filter(
                      (l) => l.chapterId === ch.id
                    );
                    return (
                      <div
                        key={ch.id}
                        className="rounded-2xl bg-[#f7f7f5] p-4 text-xs space-y-3"
                      >
                        {isEditingCh ? (
                          <div className="space-y-2 rounded-xl bg-white p-3">
                            <input
                              value={editChTitle}
                              onChange={(e) => setEditChTitle(e.target.value)}
                              className="w-full rounded-xl bg-[#f7f7f5] px-3 py-2 font-bold outline-none focus:ring-2 focus:ring-[#ff5734]"
                            />
                            <input
                              value={editChSummary}
                              onChange={(e) => setEditChSummary(e.target.value)}
                              className="w-full rounded-xl bg-[#f7f7f5] px-3 py-2 outline-none focus:ring-2 focus:ring-[#ff5734]"
                            />
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={async () => {
                                  await postAdmin("update_chapter", {
                                    id: ch.id,
                                    data: {
                                      title: editChTitle,
                                      summary: editChSummary,
                                    },
                                  });
                                  setEditingChapterId(null);
                                }}
                                className="inline-flex items-center gap-1 rounded-full bg-[#151313] px-3.5 py-1.5 font-bold text-white"
                              >
                                <Save className="h-3 w-3" /> Simpan
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingChapterId(null)}
                                className="rounded-full bg-[#f7f7f5] px-3.5 py-1.5 font-bold text-[#151313]/70"
                              >
                                Batal
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <p className="font-display text-sm font-bold text-[#151313]">
                                {ch.title}
                              </p>
                              <p className="text-[#151313]/60">{ch.summary}</p>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingChapterId(ch.id);
                                  setEditChTitle(ch.title);
                                  setEditChSummary(ch.summary);
                                }}
                                className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 font-bold text-[#151313] hover:bg-[#fccc42]"
                              >
                                <Pencil className="h-3 w-3" /> Edit Bab
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (
                                    confirm(
                                      `Hapus "${ch.title}" beserta semua pelajarannya?`
                                    )
                                  ) {
                                    postAdmin("delete_chapter", { id: ch.id });
                                  }
                                }}
                                className="rounded-full bg-white p-1.5 text-[#151313]/45 hover:bg-[#ff5734]/15 hover:text-[#ff5734]"
                                title="Hapus Bab"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        )}

                        <div className="space-y-2">
                          {chLessons.map((les) => {
                            const isSelected = selectedLessonId === les.id;
                            const hasYt =
                              Boolean(les.bunnyVideoId) &&
                              !les.bunnyVideoId?.startsWith("demo-");
                            return (
                              <div
                                key={les.id}
                                className="rounded-xl bg-white p-3 space-y-3"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="min-w-0">
                                    <p className="font-bold text-[#151313]">
                                      {les.title}
                                    </p>
                                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[#151313]/55">
                                      <span className="inline-flex items-center gap-1">
                                        <Youtube
                                          className={cn(
                                            "h-3.5 w-3.5",
                                            hasYt
                                              ? "text-[#ff5734]"
                                              : "text-[#151313]/30"
                                          )}
                                        />
                                        {hasYt
                                          ? les.bunnyVideoId
                                          : "Belum ada link YouTube"}
                                      </span>
                                      <span>·</span>
                                      <span>
                                        {les.vocabJson.length} kosakata
                                      </span>
                                      <span>·</span>
                                      <span>
                                        {les.grammarJson.length} pola kalimat
                                      </span>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        isSelected
                                          ? setSelectedLessonId(null)
                                          : openLessonEditor(les)
                                      }
                                      className={cn(
                                        "inline-flex items-center gap-1 rounded-full px-3 py-1 font-bold transition-colors",
                                        isSelected
                                          ? "bg-[#151313] text-white"
                                          : "bg-[#f7f7f5] text-[#151313] hover:bg-[#be94f5]/35"
                                      )}
                                    >
                                      <Pencil className="h-3 w-3" />
                                      {isSelected ? "Tutup" : "Edit Materi"}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (confirm(`Hapus "${les.title}"?`)) {
                                          postAdmin("delete_lesson", {
                                            id: les.id,
                                          });
                                        }
                                      }}
                                      className="rounded-full p-1.5 text-[#151313]/40 hover:bg-[#ff5734]/15 hover:text-[#ff5734]"
                                      title="Hapus Pelajaran"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </div>

                                {/* Inline Full Lesson Editor: YouTube URL + Vocab + Grammar */}
                                {isSelected && (
                                  <div className="animate-tab-in space-y-4 border-t border-[#151313]/8 pt-3">
                                    {/* Edit Title, Summary & YouTube URL */}
                                    <div className="grid gap-2 sm:grid-cols-2">
                                      <input
                                        value={editLesTitle}
                                        onChange={(e) =>
                                          setEditLesTitle(e.target.value)
                                        }
                                        placeholder="Judul pelajaran"
                                        className="rounded-xl bg-[#f7f7f5] px-3 py-2 font-semibold outline-none focus:ring-2 focus:ring-[#ff5734]"
                                      />
                                      <input
                                        value={editLesVideo}
                                        onChange={(e) =>
                                          setEditLesVideo(e.target.value)
                                        }
                                        placeholder="Link YouTube (https://youtu.be/...)"
                                        className="rounded-xl bg-[#f7f7f5] px-3 py-2 outline-none focus:ring-2 focus:ring-[#ff5734]"
                                      />
                                      <input
                                        value={editLesSummary}
                                        onChange={(e) =>
                                          setEditLesSummary(e.target.value)
                                        }
                                        placeholder="Ringkasan pelajaran"
                                        className="sm:col-span-2 rounded-xl bg-[#f7f7f5] px-3 py-2 outline-none focus:ring-2 focus:ring-[#ff5734]"
                                      />
                                      <button
                                        type="button"
                                        onClick={() =>
                                          postAdmin("update_lesson", {
                                            id: les.id,
                                            data: {
                                              title: editLesTitle,
                                              summary: editLesSummary,
                                              bunnyVideoId: editLesVideo,
                                            },
                                          })
                                        }
                                        className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#ff5734] px-4 py-2 font-bold text-white"
                                      >
                                        <Save className="h-3.5 w-3.5" /> Simpan
                                        Info &amp; Link YouTube
                                      </button>
                                    </div>

                                    {/* Vocab Manager */}
                                    <div className="rounded-xl bg-[#f7f7f5] p-3.5 space-y-2.5">
                                      <p className="font-bold text-[#151313]">
                                        Kosakata Pelajaran ({les.vocabJson.length})
                                      </p>
                                      {les.vocabJson.length > 0 && (
                                        <div className="flex flex-wrap gap-1.5">
                                          {les.vocabJson.map((v) => (
                                            <span
                                              key={v.id}
                                              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-semibold"
                                            >
                                              <strong>{v.japanese}</strong> (
                                              {v.meaning})
                                              <button
                                                type="button"
                                                onClick={() =>
                                                  postAdmin("delete_vocab", {
                                                    lessonId: les.id,
                                                    vocabId: v.id,
                                                  })
                                                }
                                                className="text-[#151313]/40 hover:text-[#ff5734]"
                                              >
                                                ×
                                              </button>
                                            </span>
                                          ))}
                                        </div>
                                      )}
                                      <div className="grid gap-2 sm:grid-cols-4">
                                        <input
                                          value={vJapanese}
                                          onChange={(e) =>
                                            setVJapanese(e.target.value)
                                          }
                                          placeholder="Kanji/Kana (misal: 本)"
                                          className="rounded-xl bg-white px-3 py-1.5 outline-none"
                                        />
                                        <input
                                          value={vReading}
                                          onChange={(e) =>
                                            setVReading(e.target.value)
                                          }
                                          placeholder="Cara baca (ほん)"
                                          className="rounded-xl bg-white px-3 py-1.5 outline-none"
                                        />
                                        <input
                                          value={vRomaji}
                                          onChange={(e) =>
                                            setVRomaji(e.target.value)
                                          }
                                          placeholder="Romaji (hon)"
                                          className="rounded-xl bg-white px-3 py-1.5 outline-none"
                                        />
                                        <input
                                          value={vMeaning}
                                          onChange={(e) =>
                                            setVMeaning(e.target.value)
                                          }
                                          placeholder="Arti (Buku)"
                                          className="rounded-xl bg-white px-3 py-1.5 outline-none"
                                        />
                                      </div>
                                      <button
                                        type="button"
                                        disabled={
                                          !vJapanese.trim() || !vMeaning.trim()
                                        }
                                        onClick={async () => {
                                          await postAdmin("add_vocab", {
                                            lessonId: les.id,
                                            data: {
                                              japanese: vJapanese,
                                              reading: vReading || vJapanese,
                                              romaji: vRomaji,
                                              meaning: vMeaning,
                                            },
                                          });
                                          setVJapanese("");
                                          setVReading("");
                                          setVRomaji("");
                                          setVMeaning("");
                                          await refreshMissingAudio();
                                        }}
                                        className="inline-flex items-center gap-1 rounded-full bg-[#151313] px-3.5 py-1.5 text-[11px] font-bold text-white disabled:opacity-45"
                                      >
                                        <Plus className="h-3 w-3" /> Tambah
                                        Kosakata
                                      </button>
                                    </div>

                                    {/* Grammar Manager */}
                                    <div className="rounded-xl bg-[#f7f7f5] p-3.5 space-y-2.5">
                                      <p className="font-bold text-[#151313]">
                                        Pola Kalimat ({les.grammarJson.length})
                                      </p>
                                      {les.grammarJson.map((g) => (
                                        <div
                                          key={g.id}
                                          className="flex items-start justify-between gap-2 rounded-xl bg-white px-3 py-2 text-[11px]"
                                        >
                                          <div>
                                            <p className="font-bold text-[#151313]">
                                              {g.pattern} — {g.meaning}
                                            </p>
                                            <p className="text-[#151313]/60">
                                              {g.explanation}
                                            </p>
                                          </div>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              postAdmin("delete_grammar", {
                                                lessonId: les.id,
                                                grammarId: g.id,
                                              })
                                            }
                                            className="text-[#151313]/40 hover:text-[#ff5734]"
                                          >
                                            <Trash2 className="h-3.5 w-3.5" />
                                          </button>
                                        </div>
                                      ))}
                                      <div className="grid gap-2 sm:grid-cols-2">
                                        <input
                                          value={gPattern}
                                          onChange={(e) =>
                                            setGPattern(e.target.value)
                                          }
                                          placeholder="Pola (misal: KB1 は KB2 です)"
                                          className="rounded-xl bg-white px-3 py-1.5 outline-none"
                                        />
                                        <input
                                          value={gMeaning}
                                          onChange={(e) =>
                                            setGMeaning(e.target.value)
                                          }
                                          placeholder="Arti pola"
                                          className="rounded-xl bg-white px-3 py-1.5 outline-none"
                                        />
                                        <input
                                          value={gExplanation}
                                          onChange={(e) =>
                                            setGExplanation(e.target.value)
                                          }
                                          placeholder="Penjelasan singkat bahasa Indonesia"
                                          className="sm:col-span-2 rounded-xl bg-white px-3 py-1.5 outline-none"
                                        />
                                        <input
                                          value={gExampleJp}
                                          onChange={(e) =>
                                            setGExampleJp(e.target.value)
                                          }
                                          placeholder="Contoh kalimat Jepang (opsional)"
                                          className="rounded-xl bg-white px-3 py-1.5 outline-none"
                                        />
                                        <input
                                          value={gExampleId}
                                          onChange={(e) =>
                                            setGExampleId(e.target.value)
                                          }
                                          placeholder="Arti contoh kalimat (opsional)"
                                          className="rounded-xl bg-white px-3 py-1.5 outline-none"
                                        />
                                      </div>
                                      <button
                                        type="button"
                                        disabled={
                                          !gPattern.trim() || !gMeaning.trim()
                                        }
                                        onClick={async () => {
                                          await postAdmin("add_grammar", {
                                            lessonId: les.id,
                                            data: {
                                              pattern: gPattern,
                                              meaning: gMeaning,
                                              explanation: gExplanation,
                                              exampleJp: gExampleJp,
                                              exampleId: gExampleId,
                                            },
                                          });
                                          setGPattern("");
                                          setGMeaning("");
                                          setGExplanation("");
                                          setGExampleJp("");
                                          setGExampleId("");
                                        }}
                                        className="inline-flex items-center gap-1 rounded-full bg-[#151313] px-3.5 py-1.5 text-[11px] font-bold text-white disabled:opacity-45"
                                      >
                                        <Plus className="h-3 w-3" /> Tambah Pola
                                        Kalimat
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: QUESTIONS */}
          {tab === "questions" && (
            <div key="admin-questions" className="animate-tab-in space-y-6">
              <div className="rounded-3xl bg-white p-6 space-y-4">
                <h2 className="font-display text-base font-bold text-[#151313]">
                  Tambah Soal ke Bank Soal
                </h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const parsedOpts = qOptions
                      .split("|")
                      .map((s) => s.trim())
                      .filter(Boolean);
                    const les = data.lessons.find((l) => l.id === qLessonId);
                    postAdmin("create_question", {
                      data: {
                        levelId: "level-n5",
                        chapterId: les?.chapterId || null,
                        lessonId: qScope === "daily_quiz" ? qLessonId : null,
                        examScope: qScope,
                        type: qType,
                        skill: qSkill,
                        difficulty: 1,
                        audioUrl: qAudioUrl.trim() || null,
                        payloadJson: {
                          prompt: qPrompt,
                          options:
                            qType === "mcq" || qType === "choukai"
                              ? parsedOpts
                              : undefined,
                          tokens: qType === "reorder" ? parsedOpts : undefined,
                          correctAnswer: qCorrect,
                          audioText:
                            qType === "choukai"
                              ? qAudioText.trim() || qCorrect
                              : undefined,
                        },
                        explanation: qExplanation,
                      },
                    });
                    setQPrompt("");
                    setQOptions("");
                    setQCorrect("");
                    setQExplanation("");
                    setQAudioText("");
                    setQAudioUrl("");
                  }}
                  className="grid gap-3 text-xs sm:grid-cols-3"
                >
                  <select
                    value={qScope}
                    onChange={(e) => setQScope(e.target.value as ExamKind)}
                    className="rounded-2xl bg-[#f7f7f5] px-4 py-2.5 font-semibold"
                  >
                    <option value="daily_quiz">Kuis Harian</option>
                    <option value="chapter_exam">Ujian Bab</option>
                    <option value="tryout_n5">Try Out JLPT N5</option>
                    <option value="placement">Tes Penempatan</option>
                  </select>
                  <select
                    value={qType}
                    onChange={(e) => setQType(e.target.value as QuestionType)}
                    className="rounded-2xl bg-[#f7f7f5] px-4 py-2.5 font-semibold"
                  >
                    <option value="mcq">Pilihan Ganda</option>
                    <option value="reorder">Susun Kalimat</option>
                    <option value="fill_blank">Isian</option>
                    <option value="choukai">Choukai</option>
                  </select>
                  <select
                    value={qSkill}
                    onChange={(e) => setQSkill(e.target.value as SkillType)}
                    className="rounded-2xl bg-[#f7f7f5] px-4 py-2.5 font-semibold"
                  >
                    <option value="kana">Kana</option>
                    <option value="vocab">Kosakata</option>
                    <option value="grammar">Tata Bahasa</option>
                    <option value="reading">Membaca</option>
                    <option value="listening">Choukai</option>
                  </select>

                  <select
                    value={qLessonId}
                    onChange={(e) => setQLessonId(e.target.value)}
                    className="sm:col-span-3 rounded-2xl bg-[#f7f7f5] px-4 py-2.5 font-semibold"
                  >
                    {data.lessons.map((l) => (
                      <option key={l.id} value={l.id}>
                        Pelajaran: {l.title}
                      </option>
                    ))}
                  </select>

                  <input
                    required
                    value={qPrompt}
                    onChange={(e) => setQPrompt(e.target.value)}
                    placeholder="Pertanyaan soal..."
                    className="sm:col-span-3 rounded-2xl bg-[#f7f7f5] px-4 py-2.5 outline-none focus:ring-2 focus:ring-[#ff5734]"
                  />
                  <input
                    value={qOptions}
                    onChange={(e) => setQOptions(e.target.value)}
                    placeholder="Pilihan / Token pisahkan dengan | (contoh: A | B | C | D)"
                    className="sm:col-span-2 rounded-2xl bg-[#f7f7f5] px-4 py-2.5 outline-none focus:ring-2 focus:ring-[#ff5734]"
                  />
                  <input
                    required
                    value={qCorrect}
                    onChange={(e) => setQCorrect(e.target.value)}
                    placeholder="Jawaban benar"
                    className="rounded-2xl bg-[#f7f7f5] px-4 py-2.5 outline-none focus:ring-2 focus:ring-[#ff5734]"
                  />
                  <input
                    required
                    value={qExplanation}
                    onChange={(e) => setQExplanation(e.target.value)}
                    placeholder="Pembahasan dalam bahasa Indonesia..."
                    className="sm:col-span-3 rounded-2xl bg-[#f7f7f5] px-4 py-2.5 outline-none focus:ring-2 focus:ring-[#ff5734]"
                  />

                  {qType === "choukai" && (
                    <div className="sm:col-span-3 rounded-2xl border border-[#be94f5]/40 bg-[#f7f7f5] p-4 space-y-3">
                      <p className="font-bold text-[#151313]">
                        Audio Soal Choukai (Gemini TTS / ElevenLabs / Upload)
                      </p>
                      <input
                        value={qAudioText}
                        onChange={(e) => setQAudioText(e.target.value)}
                        placeholder="Naskah bahasa Jepang yang dibacakan (misal: わたしはかいしゃいんです。)"
                        className="w-full rounded-xl bg-white px-3.5 py-2 outline-none focus:ring-2 focus:ring-[#ff5734]"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={audioBusy || !qAudioText.trim()}
                          onClick={() =>
                            handleGenerateAudio(qAudioText, "gemini", true)
                          }
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#151313] px-3.5 py-1.5 font-bold text-white disabled:opacity-50"
                        >
                          <Sparkles className="h-3.5 w-3.5 text-[#fccc42]" />{" "}
                          Generate Gemini TTS
                        </button>
                        <button
                          type="button"
                          disabled={audioBusy || !qAudioText.trim()}
                          onClick={() =>
                            handleGenerateAudio(qAudioText, "elevenlabs", true)
                          }
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#be94f5] px-3.5 py-1.5 font-bold text-[#151313] disabled:opacity-50"
                        >
                          <Volume2 className="h-3.5 w-3.5" /> Generate
                          ElevenLabs
                        </button>
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 font-bold text-[#151313] hover:bg-[#fccc42]/40">
                          <Upload className="h-3.5 w-3.5" /> Upload MP3/WAV
                          <input
                            type="file"
                            accept="audio/*"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleUploadAudioFile(f, true);
                            }}
                          />
                        </label>
                      </div>
                      <input
                        value={qAudioUrl}
                        onChange={(e) => setQAudioUrl(e.target.value)}
                        placeholder="URL Audio (otomatis terisi setelah generate/upload, atau tempel URL R2)"
                        className="w-full rounded-xl bg-white px-3.5 py-2 outline-none"
                      />
                      {qAudioUrl && (
                        <audio controls src={qAudioUrl} className="h-9 w-full" />
                      )}
                      {audioError && (
                        <p className="font-semibold text-[#ff5734]">
                          {audioError}
                        </p>
                      )}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#ff5734] px-5 py-2.5 font-bold text-white"
                  >
                    <Plus className="h-3.5 w-3.5" /> Tambah Soal
                  </button>
                </form>
              </div>

              <div className="rounded-3xl bg-white p-6">
                <h3 className="font-display text-base font-bold text-[#151313]">
                  Bank Soal ({data.questions.length})
                </h3>
                <div className="mt-3 divide-y divide-[#151313]/8">
                  {data.questions.map((q) => (
                    <div
                      key={q.id}
                      className="flex items-start justify-between gap-3 py-3.5 text-xs"
                    >
                      <div>
                        <span className="mr-1.5 rounded-full bg-[#151313] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                          {q.examScope}
                        </span>
                        <span className="mr-1.5 rounded-full bg-[#be94f5]/25 px-2 py-0.5 text-[10px] font-bold text-[#151313]">
                          {q.type}
                        </span>
                        <p className="mt-1.5 font-bold text-[#151313]">
                          {q.payloadJson.prompt}
                        </p>
                        <p className="text-[#151313]/60">
                          Jawaban: <strong>{q.payloadJson.correctAnswer}</strong>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          postAdmin("delete_question", { id: q.id })
                        }
                        className="rounded-xl p-2 text-[#151313]/40 hover:bg-[#ff5734]/12 hover:text-[#ff5734]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: STUDIO AUDIO AI */}
          {tab === "audio" && (
            <div
              key="admin-audio"
              className="animate-tab-in space-y-6"
            >
              {/* Missing Audio Queue (Choukai & Vocab) */}
              <div className="rounded-3xl bg-white p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-lg font-bold text-[#151313]">
                        Antrean Belum Punya Audio ({missingAudio.totalMissing})
                      </h2>
                      <span className="rounded-full bg-[#be94f5]/25 px-2.5 py-0.5 text-[11px] font-bold text-[#151313]">
                        {missingAudio.missingQuestions.length} Choukai
                      </span>
                      <span className="rounded-full bg-[#fccc42]/40 px-2.5 py-0.5 text-[11px] font-bold text-[#151313]">
                        {missingAudio.missingVocabs.length} Kosakata
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#151313]/60">
                      Generate langsung dengan{" "}
                      <strong>
                        {audioProvider === "elevenlabs"
                          ? "ElevenLabs Multilingual v2"
                          : `Gemini TTS (${geminiVoice})`}
                      </strong>{" "}
                      dan URL audio otomatis tersimpan ke database Supabase.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {batchRunning ? (
                      <button
                        type="button"
                        onClick={() => {
                          batchAbortRef.aborted = true;
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#151313] px-5 py-2.5 text-xs font-bold text-white"
                      >
                        <Square className="h-3.5 w-3.5 fill-[#ff5734] text-[#ff5734]" />
                        Hentikan ({batchProgress.done}/{batchProgress.total})
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={missingAudio.totalMissing === 0 || Boolean(generatingItemId)}
                        onClick={handleBatchGenerateMissing}
                        className="inline-flex items-center gap-2 rounded-full bg-[#ff5734] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#e54726] disabled:opacity-45"
                      >
                        <Zap className="h-3.5 w-3.5 fill-current" />
                        Generate Semua Sekaligus
                      </button>
                    )}
                  </div>
                </div>

                {/* Progress bar while batch running */}
                {batchRunning && batchProgress.total > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold text-[#151313]">
                      <span className="inline-flex items-center gap-1.5">
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-[#ff5734]" />
                        Membuat &amp; menyimpan audio...
                      </span>
                      <span>
                        {batchProgress.done} / {batchProgress.total}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#f7f7f5]">
                      <div
                        className="h-full rounded-full bg-[#ff5734] transition-all duration-300"
                        style={{
                          width: `${Math.round((batchProgress.done / batchProgress.total) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                )}

                {audioError && (
                  <p className="rounded-xl bg-[#ff5734]/12 px-4 py-2.5 text-xs font-semibold text-[#ff5734]">
                    {audioError}
                  </p>
                )}

                {/* Filter Pills */}
                {missingAudio.totalMissing > 0 && (
                  <div className="flex flex-wrap gap-1.5 text-xs">
                    {[
                      {
                        id: "all",
                        label: `Semua (${missingAudio.totalMissing})`,
                      },
                      {
                        id: "question",
                        label: `Soal Choukai (${missingAudio.missingQuestions.length})`,
                      },
                      {
                        id: "vocab",
                        label: `Kosakata (${missingAudio.missingVocabs.length})`,
                      },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() =>
                          setMissingFilter(f.id as "all" | "question" | "vocab")
                        }
                        className={cn(
                          "rounded-full px-3.5 py-1.5 font-bold transition-colors",
                          missingFilter === f.id
                            ? "bg-[#151313] text-white"
                            : "bg-[#f7f7f5] text-[#151313]/70 hover:bg-[#fccc42]/35"
                        )}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                )}

                {missingAudio.totalMissing === 0 ? (
                  <div className="flex items-center gap-3 rounded-2xl bg-emerald-50 p-4 text-xs font-bold text-emerald-900">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                    Semua soal Choukai dan kosakata sudah memiliki audio tersimpan!
                  </div>
                ) : (
                  <div className="max-h-80 overflow-y-auto sidebar-scroll-light divide-y divide-[#151313]/8 rounded-2xl border border-[#151313]/8 bg-[#f7f7f5]/60 px-4">
                    {[
                      ...(missingFilter === "vocab"
                        ? []
                        : missingAudio.missingQuestions),
                      ...(missingFilter === "question"
                        ? []
                        : missingAudio.missingVocabs),
                    ].map((item) => {
                      const isThisBusy = generatingItemId === item.id;
                      return (
                        <div
                          key={item.id}
                          className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={cn(
                                  "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase",
                                  item.targetType === "question"
                                    ? "bg-[#be94f5]/35 text-[#151313]"
                                    : "bg-[#fccc42]/50 text-[#151313]"
                                )}
                              >
                                {item.targetType === "question"
                                  ? "Choukai"
                                  : "Kosakata"}
                              </span>
                              <span className="truncate font-semibold text-[#151313]/60">
                                {item.label}
                              </span>
                            </div>
                            <p className="mt-1 font-bold text-[#151313]">
                              {item.text}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={batchRunning || Boolean(generatingItemId)}
                            onClick={() => generateMissingOne(item)}
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#151313] px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#ff5734] disabled:opacity-45"
                          >
                            {isThisBusy ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Sparkles className="h-3.5 w-3.5 text-[#fccc42]" />
                            )}
                            {isThisBusy ? "Membuat..." : "Generate & Simpan"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Manual Generator + Session Output */}
              <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7 rounded-3xl bg-white p-6 space-y-5">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#151313]">
                    Generator Audio Manual (AI + Upload)
                  </h2>
                  <p className="mt-1 text-xs text-[#151313]/60">
                    Buat audio kosakata atau listening choukai pakai{" "}
                    <strong>Gemini TTS</strong> atau <strong>ElevenLabs</strong>
                    , lalu otomatis tersimpan ke{" "}
                    <strong>
                      {audioCapabilities.storage === "supabase"
                        ? "Supabase Storage"
                        : audioCapabilities.storage === "r2"
                          ? "Cloudflare R2"
                          : "Folder Lokal (public/uploads/audio)"}
                    </strong>
                    .
                  </p>
                </div>

                {/* Status Badges */}
                <div className="flex flex-wrap gap-2 text-[11px] font-bold">
                  <span
                    className={cn(
                      "rounded-full px-3 py-1",
                      audioCapabilities.gemini
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-[#f7f7f5] text-[#151313]/50"
                    )}
                  >
                    Gemini TTS:{" "}
                    {audioCapabilities.gemini ? "Aktif" : "Belum isi GEMINI_API_KEY"}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-3 py-1",
                      audioCapabilities.elevenlabs
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-[#f7f7f5] text-[#151313]/50"
                    )}
                  >
                    ElevenLabs:{" "}
                    {audioCapabilities.elevenlabs
                      ? "Aktif"
                      : "Belum isi ELEVENLABS_API_KEY"}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-3 py-1",
                      audioCapabilities.storage !== "local"
                        ? "bg-[#be94f5]/30 text-[#151313]"
                        : "bg-[#fccc42]/40 text-[#151313]"
                    )}
                  >
                    Storage:{" "}
                    {audioCapabilities.storage === "supabase"
                      ? "Supabase Storage"
                      : audioCapabilities.storage === "r2"
                        ? "Cloudflare R2"
                        : "Lokal"}
                  </span>
                </div>

                {/* Provider Selector */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setAudioProvider("gemini")}
                    className={cn(
                      "rounded-2xl px-4 py-3 font-bold transition-colors",
                      audioProvider === "gemini"
                        ? "bg-[#151313] text-[#fccc42]"
                        : "bg-[#f7f7f5] text-[#151313]/70"
                    )}
                  >
                    Gemini 2.5 Flash TTS
                  </button>
                  <button
                    type="button"
                    onClick={() => setAudioProvider("elevenlabs")}
                    className={cn(
                      "rounded-2xl px-4 py-3 font-bold transition-colors",
                      audioProvider === "elevenlabs"
                        ? "bg-[#be94f5] text-[#151313]"
                        : "bg-[#f7f7f5] text-[#151313]/70"
                    )}
                  >
                    ElevenLabs Multilingual v2
                  </button>
                </div>

                {audioProvider === "gemini" && (
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-[#151313]/65">
                      Karakter Suara Gemini:
                    </span>
                    {["Kore", "Aoede", "Puck", "Zephyr"].map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setGeminiVoice(v)}
                        className={cn(
                          "rounded-full px-3 py-1 font-bold",
                          geminiVoice === v
                            ? "bg-[#ff5734] text-white"
                            : "bg-[#f7f7f5] text-[#151313]/70"
                        )}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                )}

                <textarea
                  rows={3}
                  value={audioText}
                  onChange={(e) => setAudioText(e.target.value)}
                  placeholder="Tulis kalimat bahasa Jepang (Hiragana/Katakana/Kanji)..."
                  className="w-full rounded-2xl bg-[#f7f7f5] p-4 text-sm font-medium outline-none focus:ring-2 focus:ring-[#ff5734]"
                />

                {audioError && (
                  <p className="rounded-xl bg-[#ff5734]/12 px-4 py-2.5 text-xs font-semibold text-[#ff5734]">
                    {audioError}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={audioBusy || !audioText.trim()}
                    onClick={() =>
                      handleGenerateAudio(audioText, audioProvider, false)
                    }
                    className="inline-flex items-center gap-2 rounded-full bg-[#ff5734] px-6 py-3 text-xs font-bold text-white hover:bg-[#e54726] disabled:opacity-50"
                  >
                    {audioBusy ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="h-4 w-4" />
                    )}
                    Generate Audio Jepang
                  </button>

                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#f7f7f5] px-5 py-3 text-xs font-bold text-[#151313] hover:bg-[#fccc42]/45">
                    <Upload className="h-4 w-4" /> Upload File MP3 / WAV
                    <input
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadAudioFile(f, false);
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-3xl bg-white p-6 space-y-4">
                <h3 className="font-display text-base font-bold text-[#151313]">
                  Hasil Audio Sesi Ini ({generatedAudios.length})
                </h3>
                {generatedAudios.length === 0 ? (
                  <p className="text-xs text-[#151313]/50">
                    Audio yang baru kamu generate atau upload akan muncul di
                    sini lengkap dengan pemutar &amp; tombol salin URL.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {generatedAudios.map((item, idx) => (
                      <div
                        key={`${item.url}-${idx}`}
                        className="rounded-2xl bg-[#f7f7f5] p-3.5 text-xs space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-bold text-[#151313]">
                            {item.label}
                          </span>
                          <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-[#151313]/70">
                            {item.provider} · {item.storage}
                          </span>
                        </div>
                        <audio controls src={item.url} className="h-9 w-full" />
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-[11px] text-[#151313]/55">
                            {item.url}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(item.url);
                              setCopiedUrl(item.url);
                              setTimeout(() => setCopiedUrl(""), 1500);
                            }}
                            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#151313] px-3 py-1 text-[10px] font-bold text-white"
                          >
                            {copiedUrl === item.url ? (
                              <>
                                <Check className="h-3 w-3 text-[#fccc42]" />{" "}
                                Disalin
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" /> Salin URL
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              </div>
            </div>
          )}

          {/* TAB 5: COHORTS & STUDENTS */}
          {tab === "cohorts" && (
            <div key="admin-cohorts" className="animate-tab-in grid gap-6 lg:grid-cols-3">
              <div className="rounded-3xl bg-white p-6 space-y-4">
                <h2 className="font-display text-base font-bold text-[#151313]">
                  Buat Angkatan Baru
                </h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    postAdmin("create_cohort", {
                      data: {
                        name: cohName,
                        targetLevel: cohLevel,
                        startDate: new Date().toISOString(),
                      },
                    });
                    setCohName("");
                  }}
                  className="space-y-3 text-xs"
                >
                  <input
                    required
                    value={cohName}
                    onChange={(e) => setCohName(e.target.value)}
                    placeholder="Nama Angkatan (misal: Angkatan 14)"
                    className="w-full rounded-2xl bg-[#f7f7f5] px-4 py-2.5 outline-none focus:ring-2 focus:ring-[#ff5734]"
                  />
                  <select
                    value={cohLevel}
                    onChange={(e) => setCohLevel(e.target.value)}
                    className="w-full rounded-2xl bg-[#f7f7f5] px-4 py-2.5 font-semibold"
                  >
                    <option value="0">Target Level 0 (Dasar)</option>
                    <option value="N5">Target JLPT N5</option>
                    <option value="N4">Target JLPT N4</option>
                  </select>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#151313] px-5 py-2.5 font-bold text-white"
                  >
                    <Plus className="h-3.5 w-3.5" /> Buat Angkatan
                  </button>
                </form>

                <div className="space-y-2 border-t border-[#151313]/8 pt-4 text-xs">
                  {data.cohorts.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-2xl bg-[#f7f7f5] px-3.5 py-2.5"
                    >
                      <p className="font-bold text-[#151313]">{c.name}</p>
                      <p className="text-[#151313]/55">
                        Target: {c.targetLevel} · Mulai{" "}
                        {formatDateId(c.startDate)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-2 rounded-3xl bg-white p-6">
                <h2 className="font-display text-base font-bold text-[#151313]">
                  Daftar Semua Peserta ({data.students.length})
                </h2>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#151313]/10 text-[#151313]/45">
                        <th className="py-2.5 pr-3">Peserta</th>
                        <th className="py-2.5 pr-3">Angkatan</th>
                        <th className="py-2.5 pr-3">Selesai</th>
                        <th className="py-2.5 pr-3">Streak</th>
                        <th className="py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#151313]/6">
                      {data.students.map((st) => (
                        <tr key={st.id}>
                          <td className="py-3 pr-3">
                            <p className="font-bold text-[#151313]">
                              {st.name}
                            </p>
                            <p className="text-[#151313]/45">{st.email}</p>
                          </td>
                          <td className="py-3 pr-3 text-[#151313]/70">
                            {st.cohortName}
                          </td>
                          <td className="py-3 pr-3 font-bold">
                            {st.completedLessons} pel.
                          </td>
                          <td className="py-3 pr-3 font-semibold">
                            {st.streakCount} hr
                          </td>
                          <td className="py-3">
                            {st.isLagging ? (
                              <span className="rounded-full bg-[#ff5734]/15 px-2.5 py-1 text-[10px] font-bold text-[#ff5734]">
                                Tertinggal
                              </span>
                            ) : (
                              <span className="rounded-full bg-[#fccc42]/45 px-2.5 py-1 text-[10px] font-bold text-[#151313]">
                                Aktif
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: ANNOUNCEMENTS */}
          {tab === "announcements" && (
            <div key="admin-announcements" className="animate-tab-in grid gap-6 lg:grid-cols-2">
              <div className="rounded-3xl bg-white p-6 space-y-4">
                <h2 className="font-display text-base font-bold text-[#151313]">
                  Kirim Pengumuman ke Dashboard Peserta
                </h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    postAdmin("create_announcement", {
                      data: {
                        title: annTitle,
                        body: annBody,
                        cohortId: annCohortId || null,
                      },
                    });
                    setAnnTitle("");
                    setAnnBody("");
                  }}
                  className="space-y-3 text-xs"
                >
                  <select
                    value={annCohortId}
                    onChange={(e) => setAnnCohortId(e.target.value)}
                    className="w-full rounded-2xl bg-[#f7f7f5] px-4 py-2.5 font-semibold"
                  >
                    <option value="">Semua Angkatan</option>
                    {data.cohorts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    value={annTitle}
                    onChange={(e) => setAnnTitle(e.target.value)}
                    placeholder="Judul pengumuman"
                    className="w-full rounded-2xl bg-[#f7f7f5] px-4 py-2.5 outline-none focus:ring-2 focus:ring-[#ff5734]"
                  />
                  <textarea
                    required
                    rows={4}
                    value={annBody}
                    onChange={(e) => setAnnBody(e.target.value)}
                    placeholder="Isi pengumuman..."
                    className="w-full rounded-2xl bg-[#f7f7f5] px-4 py-2.5 outline-none focus:ring-2 focus:ring-[#ff5734]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#ff5734] px-5 py-2.5 font-bold text-white"
                  >
                    <Bell className="h-3.5 w-3.5" /> Terbitkan Pengumuman
                  </button>
                </form>
              </div>

              <div className="rounded-3xl bg-white p-6">
                <h3 className="font-display text-base font-bold text-[#151313]">
                  Pengumuman Terbit ({data.announcements.length})
                </h3>
                <div className="mt-3 divide-y divide-[#151313]/8">
                  {data.announcements.map((a) => (
                    <div key={a.id} className="py-3.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-[#151313]">{a.title}</p>
                        <span className="shrink-0 text-[10px] font-semibold text-[#151313]/45">
                          {formatDateId(a.createdAt)}
                        </span>
                      </div>
                      <p className="mt-1 text-[#151313]/65">{a.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: MASUKAN PESERTA */}
          {tab === "feedbacks" && (
            <div key="admin-feedbacks" className="animate-tab-in rounded-3xl bg-white p-6 space-y-4">
              <div>
                <h2 className="font-display text-base font-bold text-[#151313]">
                  Saran, Kritik &amp; Request Materi dari Peserta (
                  {data.feedbacks?.length ?? 0})
                </h2>
                <p className="mt-0.5 text-xs text-[#151313]/55">
                  Semua pesan yang dikirim peserta lewat modal &ldquo;Dukung
                  Project → Saran &amp; Materi&rdquo; tampil di sini.
                </p>
              </div>

              {!data.feedbacks || data.feedbacks.length === 0 ? (
                <p className="rounded-2xl bg-[#f7f7f5] p-5 text-xs text-[#151313]/55">
                  Belum ada masukan dari peserta.
                </p>
              ) : (
                <div className="divide-y divide-[#151313]/8">
                  {data.feedbacks.map((fb) => (
                    <div key={fb.id} className="py-4 text-xs space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase",
                              fb.category === "materi"
                                ? "bg-[#be94f5]/30 text-[#151313]"
                                : fb.category === "bug"
                                  ? "bg-[#ff5734]/15 text-[#ff5734]"
                                  : "bg-[#fccc42]/45 text-[#151313]"
                            )}
                          >
                            {fb.category === "materi"
                              ? "Request Materi"
                              : fb.category === "bug"
                                ? "Lapor Bug"
                                : "Saran & Kritik"}
                          </span>
                          <span className="font-bold text-[#151313]">
                            {fb.userName}
                          </span>
                          <span className="text-[#151313]/45">
                            ({fb.userEmail})
                          </span>
                        </div>
                        <span className="text-[10px] font-semibold text-[#151313]/45">
                          {formatDateId(fb.createdAt)}
                        </span>
                      </div>
                      <p className="leading-relaxed text-[#151313]/80">
                        {fb.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
