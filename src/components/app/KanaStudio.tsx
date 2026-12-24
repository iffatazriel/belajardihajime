"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  CheckCircle2,
  Eraser,
  Eye,
  EyeOff,
  Flame,
  Lightbulb,
  PenTool,
  RotateCcw,
  Sparkles,
  Volume2,
  Zap,
} from "lucide-react";
import {
  HIRAGANA_LIST,
  KATAKANA_LIST,
  KANA_ROWS_BASIC,
  KANA_ROWS_DAKUTEN,
  type KanaChar,
  type KanaGroup,
} from "@/data/kana";
import { resolveManifestAudioUrl } from "@/lib/audio-manifest";
import { cn, shuffleArray } from "@/lib/utils";

const STORAGE_KEY = "nihongo_kana_mastered_v1";

let activeKanaAudio: HTMLAudioElement | null = null;

function speakJapanese(text: string) {
  if (typeof window === "undefined") return;

  // Stop any currently playing sound cleanly
  if (activeKanaAudio) {
    activeKanaAudio.pause();
    activeKanaAudio.currentTime = 0;
    activeKanaAudio = null;
  }

  const mp3Url = resolveManifestAudioUrl(text);
  if (mp3Url) {
    const audio = new Audio(mp3Url);
    activeKanaAudio = audio;
    audio.play().catch(() => {
      speakWithBrowserFallback(text);
    });
    return;
  }

  speakWithBrowserFallback(text);
}

function speakWithBrowserFallback(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ja-JP";
  u.rate = 0.85;
  const voices = window.speechSynthesis.getVoices();
  const jaVoice = voices.find((v) => v.lang.toLowerCase().startsWith("ja"));
  if (jaVoice) u.voice = jaVoice;
  window.speechSynthesis.speak(u);
}

function KanaDrawingCanvas({ char }: { char: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [showGuide, setShowGuide] = useState(true);

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, []);

  useEffect(() => {
    clearCanvas();
  }, [char, clearCanvas]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const pt = getPoint(e);
    drawingRef.current = true;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 10;
    ctx.strokeStyle = "#151313";
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    if (!ctx) return;
    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const handleUp = () => {
    drawingRef.current = false;
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#151313]">
          <PenTool className="h-3.5 w-3.5 text-[#ff5734]" /> Kanvas Latihan Tulis
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowGuide((g) => !g)}
            className="inline-flex items-center gap-1 rounded-full bg-[#f7f7f5] px-2.5 py-1 text-[11px] font-semibold text-[#151313]/70 hover:bg-[#be94f5]/25"
          >
            {showGuide ? (
              <>
                <EyeOff className="h-3 w-3" /> Sembunyikan
              </>
            ) : (
              <>
                <Eye className="h-3 w-3" /> Panduan
              </>
            )}
          </button>
          <button
            type="button"
            onClick={clearCanvas}
            className="inline-flex items-center gap-1 rounded-full bg-[#f7f7f5] px-2.5 py-1 text-[11px] font-semibold text-[#151313]/70 hover:bg-[#ff5734]/15 hover:text-[#ff5734]"
          >
            <Eraser className="h-3 w-3" /> Hapus
          </button>
        </div>
      </div>

      <div className="relative mx-auto aspect-square w-full max-w-[230px] overflow-hidden rounded-2xl border-2 border-dashed border-[#151313]/15 bg-[#f7f7f5]">
        {/* Crosshair guide lines */}
        <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-[#151313]/8" />
        <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-[#151313]/8" />

        {/* Ghost tracing letter */}
        {showGuide && (
          <div className="pointer-events-none absolute inset-0 flex select-none items-center justify-center text-[132px] font-bold leading-none text-[#151313]/12">
            {char}
          </div>
        )}

        <canvas
          ref={canvasRef}
          width={280}
          height={280}
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={handleUp}
          onPointerCancel={handleUp}
          className="relative z-10 h-full w-full touch-none cursor-crosshair"
        />
      </div>
      <p className="text-center text-[11px] text-[#151313]/45">
        Tulis di kotak di atas pakai jari (HP) atau mouse untuk melatih ingatan
        otot.
      </p>
    </div>
  );
}

export function KanaStudio() {
  const [tab, setTab] = useState<"hiragana" | "katakana" | "drill">("hiragana");
  const [group, setGroup] = useState<KanaGroup>("basic");
  const [selected, setSelected] = useState<KanaChar>(HIRAGANA_LIST[0]);
  const [mastered, setMastered] = useState<Set<string>>(new Set());

  // Drill state
  const [drillScript, setDrillScript] = useState<"hiragana" | "katakana" | "both">("hiragana");
  const [drillScope, setDrillScope] = useState<"starter" | "middle" | "end" | "all_basic" | "dakuten">("starter");
  const [drillMode, setDrillMode] = useState<"mcq" | "typing">("mcq");
  const [drillQueue, setDrillQueue] = useState<KanaChar[]>([]);
  const [drillIdx, setDrillIdx] = useState(0);
  const [drillOptions, setDrillOptions] = useState<string[]>([]);
  const [typedInput, setTypedInput] = useState("");
  const [drillFeedback, setDrillFeedback] = useState<{
    correct: boolean;
    expected: string;
  } | null>(null);
  const [drillScore, setDrillScore] = useState(0);
  const [drillStreak, setDrillStreak] = useState(0);
  const [drillDone, setDrillDone] = useState(false);

  // Load persisted mastery
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setMastered(new Set(JSON.parse(raw)));
    } catch {}
  }, []);

  const persistMastered = (next: Set<string>) => {
    setMastered(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(next)));
    } catch {}
  };

  const toggleMastered = (id: string) => {
    const next = new Set(mastered);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    persistMastered(next);
  };

  const markMastered = (id: string) => {
    if (mastered.has(id)) return;
    const next = new Set(mastered);
    next.add(id);
    persistMastered(next);
  };

  // Switch selected char when tab/group changes
  const handleSelectTab = (nextTab: "hiragana" | "katakana" | "drill") => {
    setTab(nextTab);
    if (nextTab === "hiragana") {
      const first = HIRAGANA_LIST.find((k) => k.group === group) || HIRAGANA_LIST[0];
      setSelected(first);
    } else if (nextTab === "katakana") {
      const first = KATAKANA_LIST.find((k) => k.group === group) || KATAKANA_LIST[0];
      setSelected(first);
    }
  };

  const handleSelectGroup = (nextGroup: KanaGroup) => {
    setGroup(nextGroup);
    const list = tab === "katakana" ? KATAKANA_LIST : HIRAGANA_LIST;
    const first = list.find((k) => k.group === nextGroup);
    if (first) setSelected(first);
  };

  // Build drill options for current item
  const buildOptions = useCallback((target: KanaChar, pool: KanaChar[]) => {
    const distractors = shuffleArray(
      pool.filter((k) => k.romaji !== target.romaji)
    )
      .slice(0, 3)
      .map((k) => k.romaji);
    return shuffleArray([target.romaji, ...distractors]);
  }, []);

  const startDrill = () => {
    const basePool =
      drillScript === "hiragana"
        ? HIRAGANA_LIST
        : drillScript === "katakana"
          ? KATAKANA_LIST
          : [...HIRAGANA_LIST, ...KATAKANA_LIST];

    let filtered = basePool;
    if (drillScope === "starter") {
      filtered = basePool.filter(
        (k) => k.group === "basic" && ["a", "k", "s"].includes(k.row)
      );
    } else if (drillScope === "middle") {
      filtered = basePool.filter(
        (k) => k.group === "basic" && ["t", "n", "h"].includes(k.row)
      );
    } else if (drillScope === "end") {
      filtered = basePool.filter(
        (k) => k.group === "basic" && ["m", "y", "r", "w"].includes(k.row)
      );
    } else if (drillScope === "all_basic") {
      filtered = basePool.filter((k) => k.group === "basic");
    } else {
      filtered = basePool.filter((k) => k.group === "dakuten");
    }

    const picked = shuffleArray(filtered).slice(0, 10);
    setDrillQueue(picked);
    setDrillIdx(0);
    setDrillScore(0);
    setDrillStreak(0);
    setDrillDone(false);
    setDrillFeedback(null);
    setTypedInput("");
    if (picked[0]) {
      setDrillOptions(buildOptions(picked[0], filtered));
      speakJapanese(picked[0].char);
    }
  };

  const currentDrill = drillQueue[drillIdx];

  const submitDrillAnswer = (ans: string) => {
    if (!currentDrill || drillFeedback) return;
    const isCorrect =
      ans.trim().toLowerCase() === currentDrill.romaji.toLowerCase();
    setDrillFeedback({ correct: isCorrect, expected: currentDrill.romaji });
    if (isCorrect) {
      setDrillScore((s) => s + 1);
      setDrillStreak((st) => st + 1);
      markMastered(currentDrill.id);
    } else {
      setDrillStreak(0);
    }
  };

  const nextDrillItem = () => {
    const nextI = drillIdx + 1;
    if (nextI >= drillQueue.length) {
      setDrillDone(true);
      return;
    }
    setDrillIdx(nextI);
    setDrillFeedback(null);
    setTypedInput("");
    const nextItem = drillQueue[nextI];
    const pool =
      nextItem.script === "hiragana" ? HIRAGANA_LIST : KATAKANA_LIST;
    setDrillOptions(buildOptions(nextItem, pool));
    speakJapanese(nextItem.char);
  };

  const activeList = tab === "katakana" ? KATAKANA_LIST : HIRAGANA_LIST;
  const rows = group === "basic" ? KANA_ROWS_BASIC : KANA_ROWS_DAKUTEN;

  const hiraBasicMastered = HIRAGANA_LIST.filter(
    (k) => k.group === "basic" && mastered.has(k.id)
  ).length;
  const kataBasicMastered = KATAKANA_LIST.filter(
    (k) => k.group === "basic" && mastered.has(k.id)
  ).length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-[2rem] bg-[#151313] p-6 text-white sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-block rounded-full bg-[#fccc42] px-3 py-1 text-[11px] font-bold text-[#151313]">
              Level 0 · Mulai dari Nol
            </span>
            <h1 className="mt-3 font-display text-2xl font-bold sm:text-3xl">
              Studio Hiragana &amp; Katakana
            </h1>
            <p className="mt-1 text-xs text-white/65 sm:text-sm">
              Pelajari semua 46 huruf dasar + dakuten dengan audio pelafalan,
              tips cara ingat, kanvas tulis, dan latihan drill cepat.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <div className="rounded-2xl bg-white/10 px-4 py-3 text-center">
              <span className="block font-display text-xl font-bold text-[#fccc42]">
                {hiraBasicMastered}/46
              </span>
              <span className="text-[11px] text-white/65">Hiragana</span>
            </div>
            <div className="rounded-2xl bg-white/10 px-4 py-3 text-center">
              <span className="block font-display text-xl font-bold text-[#be94f5]">
                {kataBasicMastered}/46
              </span>
              <span className="text-[11px] text-white/65">Katakana</span>
            </div>
          </div>
        </div>

        {/* Main Studio Tabs */}
        <div className="mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-4">
          {[
            { id: "hiragana", label: "Hiragana (あ–ん)" },
            { id: "katakana", label: "Katakana (ア–ン)" },
            { id: "drill", label: "Latihan Drill Cepat" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() =>
                handleSelectTab(t.id as "hiragana" | "katakana" | "drill")
              }
              className={cn(
                "rounded-full px-4 py-2 text-xs font-bold transition-all",
                tab === t.id
                  ? "bg-[#ff5734] text-white"
                  : "bg-white/10 text-white/75 hover:bg-white/20"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1 & 2: INTERACTIVE CHART + STICKY DETAIL/WRITING SIDEBAR */}
      {(tab === "hiragana" || tab === "katakana") && (
        <div key={`${tab}-${group}`} className="animate-tab-in flex flex-col gap-6 xl:flex-row xl:items-start">
          {/* Left: Kana Chart */}
          <div className="min-w-0 flex-1 rounded-3xl bg-white p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-[#151313]">
                  {tab === "hiragana" ? "Tabel Hiragana" : "Tabel Katakana"}
                </h2>
                <p className="text-xs text-[#151313]/55">
                  Ketuk huruf untuk mendengar pelafalan dan berlatih menulis di
                  panel kanan.
                </p>
              </div>
              <div className="flex gap-1.5 rounded-full bg-[#f7f7f5] p-1">
                <button
                  type="button"
                  onClick={() => handleSelectGroup("basic")}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors",
                    group === "basic"
                      ? "bg-[#151313] text-white"
                      : "text-[#151313]/65"
                  )}
                >
                  46 Dasar
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectGroup("dakuten")}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors",
                    group === "dakuten"
                      ? "bg-[#151313] text-white"
                      : "text-[#151313]/65"
                  )}
                >
                  Dakuten (゛/゜)
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {rows.map((r) => {
                const chars = activeList.filter(
                  (k) => k.group === group && k.row === r.id
                );
                return (
                  <div key={r.id} className="space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#151313]/45">
                      {r.label}
                    </p>
                    <div className="grid grid-cols-5 gap-2">
                      {chars.map((k) => {
                        const isSelected = selected.id === k.id;
                        const isMastered = mastered.has(k.id);
                        return (
                          <button
                            key={k.id}
                            type="button"
                            onClick={() => {
                              setSelected(k);
                              speakJapanese(k.char);
                            }}
                            className={cn(
                              "relative flex flex-col items-center justify-center rounded-2xl py-3 transition-all active:scale-95",
                              isSelected
                                ? "bg-[#ff5734] text-white shadow-sm"
                                : "bg-[#f7f7f5] text-[#151313] hover:bg-[#fccc42]/35"
                            )}
                          >
                            {isMastered && (
                              <span
                                className={cn(
                                  "absolute right-2 top-2 h-2 w-2 rounded-full",
                                  isSelected ? "bg-[#fccc42]" : "bg-emerald-500"
                                )}
                              />
                            )}
                            <span className="text-2xl font-bold leading-none sm:text-3xl">
                              {k.char}
                            </span>
                            <span
                              className={cn(
                                "mt-1.5 text-[11px] font-bold",
                                isSelected ? "text-white/90" : "text-[#151313]/55"
                              )}
                            >
                              {k.romaji}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Sticky Character Inspector & Tracing Canvas */}
          <aside className="xl:w-88 xl:shrink-0">
            <div className="sticky top-6 rounded-3xl bg-white p-5 sm:p-6 space-y-5">
              {/* Big Char Header */}
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#f7f7f5] p-4">
                <div className="flex items-center gap-4">
                  <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#151313] text-4xl font-bold text-[#fccc42]">
                    {selected.char}
                  </span>
                  <div>
                    <p className="font-display text-2xl font-bold text-[#151313]">
                      {selected.romaji}
                    </p>
                    <p className="text-xs font-medium text-[#151313]/55">
                      {selected.rowLabel} · {selected.strokes} goresan
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => speakJapanese(selected.char)}
                  aria-label="Putar suara huruf"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#be94f5]/30 text-[#151313] hover:bg-[#be94f5]/50"
                >
                  <Volume2 className="h-5 w-5" />
                </button>
              </div>

              {/* Mnemonic */}
              <div className="rounded-2xl bg-[#fccc42]/25 p-4 text-xs">
                <p className="flex items-center gap-1.5 font-bold text-[#151313]">
                  <Lightbulb className="h-3.5 w-3.5 text-[#ff5734]" /> Tips Cara
                  Ingat
                </p>
                <p className="mt-1 leading-relaxed text-[#151313]/80">
                  {selected.mnemonic}
                </p>
              </div>

              {/* Example Word */}
              <div className="flex items-center justify-between rounded-2xl bg-[#f7f7f5] px-4 py-3 text-xs">
                <div>
                  <p className="text-[10px] font-bold uppercase text-[#151313]/45">
                    Contoh Kata
                  </p>
                  <p className="mt-0.5 text-base font-bold text-[#151313]">
                    {selected.example.jp}
                  </p>
                  <p className="text-[#151313]/65">
                    {selected.example.romaji} —{" "}
                    <strong className="text-[#ff5734]">
                      {selected.example.meaning}
                    </strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => speakJapanese(selected.example.jp)}
                  className="rounded-full bg-white p-2.5 text-[#151313] hover:bg-[#be94f5]/30"
                  aria-label="Putar contoh kata"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>

              {/* Tracing Canvas */}
              <KanaDrawingCanvas char={selected.char} />

              {/* Mastery Toggle */}
              <button
                type="button"
                onClick={() => toggleMastered(selected.id)}
                className={cn(
                  "flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-xs font-bold transition-colors",
                  mastered.has(selected.id)
                    ? "bg-emerald-600 text-white"
                    : "bg-[#151313] text-white hover:bg-[#ff5734]"
                )}
              >
                <CheckCircle2 className="h-4 w-4" />
                {mastered.has(selected.id)
                  ? "Sudah Hafal (Klik untuk batal)"
                  : "Tandai Sudah Hafal"}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* TAB 3: INTERACTIVE KANA DRILL */}
      {tab === "drill" && (
        <div key="tab-drill" className="animate-tab-in mx-auto max-w-2xl space-y-5">
          {/* Setup Card */}
          {drillQueue.length === 0 && (
            <div className="rounded-3xl bg-white p-6 sm:p-8 space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-[#151313]">
                  Latihan Drill Cepat (10 Soal)
                </h2>
                <p className="mt-1 text-xs text-[#151313]/60">
                  Pilih huruf &amp; baris yang ingin dilatih. Jawaban benar
                  otomatis menandai huruf sebagai sudah hafal.
                </p>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="mb-2 block font-bold text-[#151313]">
                    Jenis Huruf
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: "hiragana", label: "Hiragana" },
                      { id: "katakana", label: "Katakana" },
                      { id: "both", label: "Campuran" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setDrillScript(
                            opt.id as "hiragana" | "katakana" | "both"
                          )
                        }
                        className={cn(
                          "rounded-2xl py-2.5 font-bold transition-colors",
                          drillScript === opt.id
                            ? "bg-[#151313] text-[#fccc42]"
                            : "bg-[#f7f7f5] text-[#151313]/70"
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block font-bold text-[#151313]">
                    Cakupan Baris
                  </label>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {[
                      { id: "starter", label: "Pemula (A, K, S)" },
                      { id: "middle", label: "Menengah (T, N, H)" },
                      { id: "end", label: "Lanjutan (M, Y, R, W)" },
                      { id: "all_basic", label: "Semua 46 Dasar" },
                      { id: "dakuten", label: "Dakuten (G–P)" },
                    ].map((sc) => (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() =>
                          setDrillScope(sc.id as typeof drillScope)
                        }
                        className={cn(
                          "rounded-2xl px-3 py-2.5 font-bold transition-colors",
                          drillScope === sc.id
                            ? "bg-[#be94f5] text-[#151313]"
                            : "bg-[#f7f7f5] text-[#151313]/70"
                        )}
                      >
                        {sc.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block font-bold text-[#151313]">
                    Mode Menjawab
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDrillMode("mcq")}
                      className={cn(
                        "rounded-2xl py-2.5 font-bold transition-colors",
                        drillMode === "mcq"
                          ? "bg-[#fccc42] text-[#151313]"
                          : "bg-[#f7f7f5] text-[#151313]/70"
                      )}
                    >
                      Pilihan Ganda (4 Opsi)
                    </button>
                    <button
                      type="button"
                      onClick={() => setDrillMode("typing")}
                      className={cn(
                        "rounded-2xl py-2.5 font-bold transition-colors",
                        drillMode === "typing"
                          ? "bg-[#fccc42] text-[#151313]"
                          : "bg-[#f7f7f5] text-[#151313]/70"
                      )}
                    >
                      Ketik Romaji
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={startDrill}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#ff5734] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#e54726]"
              >
                <Zap className="h-4 w-4 fill-current" /> Mulai Drill 10 Soal
              </button>
            </div>
          )}

          {/* Active Drill Card */}
          {drillQueue.length > 0 && !drillDone && currentDrill && (
            <div className="rounded-3xl bg-white p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="rounded-full bg-[#151313] px-3 py-1 text-white">
                  Soal {drillIdx + 1} / {drillQueue.length}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#fccc42]/40 px-3 py-1 text-[#151313]">
                  <Flame className="h-3.5 w-3.5 text-[#ff5734]" /> Streak{" "}
                  {drillStreak}
                </span>
              </div>

              <div className="py-4 text-center space-y-3">
                <span className="inline-block rounded-full bg-[#be94f5]/25 px-3 py-0.5 text-[11px] font-bold uppercase text-[#151313]">
                  {currentDrill.script} · {currentDrill.rowLabel}
                </span>
                <div className="text-8xl font-bold text-[#151313]">
                  {currentDrill.char}
                </div>
                <button
                  type="button"
                  onClick={() => speakJapanese(currentDrill.char)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#f7f7f5] px-4 py-1.5 text-xs font-bold text-[#151313] hover:bg-[#be94f5]/30"
                >
                  <Volume2 className="h-3.5 w-3.5" /> Dengar Suara
                </button>
              </div>

              {drillMode === "mcq" ? (
                <div className="grid grid-cols-2 gap-3">
                  {drillOptions.map((opt) => {
                    const isRight = drillFeedback && opt === currentDrill.romaji;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={Boolean(drillFeedback)}
                        onClick={() => submitDrillAnswer(opt)}
                        className={cn(
                          "rounded-2xl py-4 font-display text-lg font-bold transition-all",
                          !drillFeedback
                            ? "bg-[#f7f7f5] text-[#151313] hover:bg-[#fccc42]/45"
                            : isRight
                              ? "bg-emerald-500 text-white"
                              : "bg-[#f7f7f5] text-[#151313]/35"
                        )}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (typedInput.trim()) submitDrillAnswer(typedInput);
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    autoFocus
                    disabled={Boolean(drillFeedback)}
                    value={typedInput}
                    onChange={(e) => setTypedInput(e.target.value)}
                    placeholder="Ketik romaji (contoh: ka, shi, tsu)..."
                    className="flex-1 rounded-2xl border-2 border-[#151313]/15 bg-[#f7f7f5] px-4 py-3 text-sm font-bold outline-none focus:border-[#ff5734] focus:bg-white"
                  />
                  <button
                    type="submit"
                    disabled={Boolean(drillFeedback) || !typedInput.trim()}
                    className="rounded-2xl bg-[#ff5734] px-5 py-3 text-xs font-bold text-white disabled:opacity-50"
                  >
                    Cek
                  </button>
                </form>
              )}

              {drillFeedback && (
                <div
                  className={cn(
                    "rounded-2xl p-4 text-xs space-y-2",
                    drillFeedback.correct
                      ? "bg-emerald-50 text-emerald-950"
                      : "bg-[#fccc42]/30 text-[#151313]"
                  )}
                >
                  <p className="font-bold">
                    {drillFeedback.correct
                      ? `Benar! ${currentDrill.char} = "${currentDrill.romaji}"`
                      : `Belum tepat — ${currentDrill.char} dibaca "${drillFeedback.expected}"`}
                  </p>
                  <p className="text-[#151313]/75">{currentDrill.mnemonic}</p>
                  <button
                    type="button"
                    onClick={nextDrillItem}
                    className="mt-1 rounded-full bg-[#151313] px-5 py-2 text-xs font-bold text-white"
                  >
                    {drillIdx + 1 >= drillQueue.length
                      ? "Lihat Hasil"
                      : "Huruf Berikutnya →"}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Drill Summary */}
          {drillDone && (
            <div className="rounded-3xl bg-[#151313] p-8 text-center text-white space-y-4">
              <Sparkles className="mx-auto h-10 w-10 text-[#fccc42]" />
              <h2 className="font-display text-2xl font-bold">
                Skor Drill: {drillScore} / {drillQueue.length} (
                {Math.round((drillScore / drillQueue.length) * 100)}%)
              </h2>
              <p className="text-xs text-white/65">
                {drillScore >= 9
                  ? "Luar biasa! Kamu sudah memenuhi syarat lulus Kana minimal 90%."
                  : "Terus ulang beberapa kali sampai akurasi minimal 90%."}
              </p>
              <div className="flex flex-wrap justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={startDrill}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#ff5734] px-5 py-2.5 text-xs font-bold text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Ulangi Drill
                </button>
                <button
                  type="button"
                  onClick={() => setDrillQueue([])}
                  className="rounded-full bg-white/15 px-5 py-2.5 text-xs font-bold text-white"
                >
                  Ganti Pengaturan
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
