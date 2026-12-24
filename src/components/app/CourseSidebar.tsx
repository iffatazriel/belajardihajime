"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronDown,
  Lock,
  PlayCircle,
  BookOpen,
  PanelLeftClose,
  ListTree,
  X,
} from "lucide-react";
import type { Chapter, Lesson, LessonProgress, Level } from "@/types";
import { cn } from "@/lib/utils";

interface CourseSidebarProps {
  levels: Level[];
  chapters: Chapter[];
  lessons: Lesson[];
  progressList: LessonProgress[];
  unlockedLessonIds: string[];
  activeLessonId?: string;
  currentLevelId: string;
}

export function CourseSidebar({
  levels,
  chapters,
  lessons,
  progressList,
  unlockedLessonIds,
  activeLessonId,
  currentLevelId,
}: CourseSidebarProps) {
  const completedMap = new Map(
    progressList.map((p) => [p.lessonId, p])
  );
  const unlockedSet = new Set(unlockedLessonIds);

  // Determine initially open chapters (chapter of active lesson, or first chapter of current level)
  const activeLesson = lessons.find((l) => l.id === activeLessonId);
  const defaultOpen = new Set<string>(
    activeLesson
      ? [activeLesson.chapterId]
      : chapters
          .filter((c) => c.levelId === currentLevelId)
          .slice(0, 2)
          .map((c) => c.id)
  );
  if (defaultOpen.size === 0 && chapters[0]) defaultOpen.add(chapters[0].id);

  const [openChapters, setOpenChapters] = useState<Set<string>>(defaultOpen);
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleChapter = (id: string) => {
    setOpenChapters((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const completedCount = progressList.filter((p) => p.completed).length;
  const totalCount = lessons.length;
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const OutlineBody = (
    <div className="flex h-full flex-col bg-white">
      {/* Header */}
      <div className="border-b border-[#151313]/8 p-4">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 font-display text-sm font-bold text-[#151313]">
            <ListTree className="h-4 w-4 text-[#ff5734]" />
            Daftar Materi Kursus
          </span>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1 text-[#151313]/50 hover:bg-[#f7f7f5] xl:hidden"
            aria-label="Tutup daftar materi"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between text-[11px] font-semibold text-[#151313]/60">
          <span>
            {completedCount}/{totalCount} pelajaran selesai
          </span>
          <span className="font-bold text-[#151313]">{pct}%</span>
        </div>
        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#f7f7f5]">
          <div
            className="h-full rounded-full bg-[#ff5734] transition-all"
            style={{ width: `${Math.max(4, pct)}%` }}
          />
        </div>
      </div>

      {/* Scrollable Tree */}
      <div className="sidebar-scroll-light flex-1 overflow-y-auto p-3 space-y-4">
        {levels
          .filter((lv) => lv.isMvp)
          .map((level) => {
            const levelChapters = chapters.filter(
              (c) => c.levelId === level.id
            );
            return (
              <div key={level.id} className="space-y-2">
                <div className="flex items-center justify-between px-2">
                  <span className="font-display text-xs font-bold uppercase tracking-wide text-[#151313]/55">
                    {level.title}
                  </span>
                  {level.id === currentLevelId && (
                    <span className="rounded-full bg-[#be94f5]/25 px-2 py-0.5 text-[10px] font-bold text-[#151313]">
                      Aktif
                    </span>
                  )}
                </div>

                {levelChapters.map((ch) => {
                  const chLessons = lessons.filter(
                    (l) => l.chapterId === ch.id
                  );
                  const chDone = chLessons.filter(
                    (l) => completedMap.get(l.id)?.completed
                  ).length;
                  const isOpen = openChapters.has(ch.id);

                  return (
                    <div
                      key={ch.id}
                      className="overflow-hidden rounded-2xl border border-[#151313]/8 bg-[#f7f7f5]/70"
                    >
                      <button
                        type="button"
                        onClick={() => toggleChapter(ch.id)}
                        className="flex w-full items-center justify-between gap-2 px-3.5 py-3 text-left transition-colors hover:bg-[#f7f7f5]"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[#151313]">
                            {ch.title}
                          </p>
                          <p className="text-[10px] font-medium text-[#151313]/50">
                            {chDone}/{chLessons.length} selesai
                          </p>
                        </div>
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 shrink-0 text-[#151313]/45 transition-transform duration-200",
                            isOpen ? "rotate-0" : "-rotate-90"
                          )}
                        />
                      </button>

                      <div className="accordion-panel" data-open={isOpen}>
                        <div className="accordion-inner">
                          <div className="space-y-1 border-t border-[#151313]/6 bg-white p-2">
                            {chLessons.map((les) => {
                              const prog = completedMap.get(les.id);
                              const done = Boolean(prog?.completed);
                              const unlocked = unlockedSet.has(les.id);
                              const isActive = les.id === activeLessonId;

                              if (!unlocked) {
                                return (
                                  <div
                                    key={les.id}
                                    className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs text-[#151313]/35"
                                  >
                                    <Lock className="h-3.5 w-3.5 shrink-0" />
                                    <span className="truncate">{les.title}</span>
                                  </div>
                                );
                              }

                              return (
                                <Link
                                  key={les.id}
                                  href={`/app/learn/${les.id}`}
                                  onClick={() => setMobileOpen(false)}
                                  className={cn(
                                    "flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs transition-colors duration-150",
                                    isActive
                                      ? "bg-[#151313] font-bold text-white"
                                      : "font-medium text-[#151313]/80 hover:bg-[#f7f7f5]"
                                  )}
                                >
                                  <span className="flex min-w-0 items-center gap-2">
                                    {done ? (
                                      <CheckCircle2
                                        className={cn(
                                          "h-3.5 w-3.5 shrink-0",
                                          isActive
                                            ? "text-[#fccc42]"
                                            : "text-emerald-600"
                                        )}
                                      />
                                    ) : (
                                      <PlayCircle
                                        className={cn(
                                          "h-3.5 w-3.5 shrink-0",
                                          isActive
                                            ? "text-[#ff5734]"
                                            : "text-[#ff5734]"
                                        )}
                                      />
                                    )}
                                    <span className="truncate">{les.title}</span>
                                  </span>
                                  {done && (
                                    <span
                                      className={cn(
                                        "shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                                        isActive
                                          ? "bg-white/15 text-[#fccc42]"
                                          : "bg-[#fccc42]/30 text-[#151313]"
                                      )}
                                    >
                                      {prog?.bestQuizScore ?? 100}%
                                    </span>
                                  )}
                                </Link>
                              );
                            })}

                            {/* Chapter Exam Action */}
                            <div className="mt-1.5 flex gap-1.5 border-t border-[#151313]/6 pt-2">
                              <Link
                                href={`/app/exam/${ch.id}?kind=chapter_exam`}
                                onClick={() => setMobileOpen(false)}
                                className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#fccc42]/35 px-2.5 py-1.5 text-[11px] font-bold text-[#151313] transition-colors hover:bg-[#fccc42]/60"
                              >
                                <BookOpen className="h-3 w-3" /> Ujian Bab
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile / Tablet Trigger Button */}
      <div className="mb-4 xl:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-[#151313] px-4 py-2 text-xs font-bold text-white shadow-xs"
        >
          <PanelLeftClose className="h-3.5 w-3.5 text-[#fccc42]" />
          Daftar Bab &amp; Pelajaran ({completedCount}/{totalCount})
        </button>
      </div>

      {/* Mobile Drawer (GPU slide-in, no heavy backdrop-blur) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 xl:hidden">
          <div
            className="animate-fade-in fixed inset-0 bg-[#151313]/50"
            onClick={() => setMobileOpen(false)}
          />
          <div className="animate-drawer-right fixed inset-y-0 right-0 w-80 max-w-[90vw] overflow-hidden shadow-2xl">
            {OutlineBody}
          </div>
        </div>
      )}

      {/* Desktop Sticky Course Outline Sidebar */}
      <aside className="hidden xl:block xl:w-80 xl:shrink-0">
        <div className="sticky top-6 max-h-[calc(100vh-3rem)] overflow-hidden rounded-3xl border border-[#151313]/8 shadow-[0_10px_30px_-18px_rgba(21,19,19,0.12)]">
          {OutlineBody}
        </div>
      </aside>
    </>
  );
}
