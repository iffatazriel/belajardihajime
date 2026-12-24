import type { Chapter, Lesson, LessonProgress } from "@/types";

export function computeCurriculumAccess(params: {
  chapters: Chapter[];
  lessons: Lesson[];
  progressList: LessonProgress[];
  currentLevelId: string;
}) {
  const { chapters, lessons, progressList, currentLevelId } = params;
  const completedIds = new Set(
    progressList.filter((p) => p.completed).map((p) => p.lessonId)
  );

  const orderedLessonIds = chapters.flatMap((ch) =>
    lessons.filter((l) => l.chapterId === ch.id).map((l) => l.id)
  );

  const unlockedIds = new Set<string>();
  for (let i = 0; i < orderedLessonIds.length; i++) {
    const id = orderedLessonIds[i];
    if (i === 0) {
      unlockedIds.add(id);
    } else if (completedIds.has(orderedLessonIds[i - 1])) {
      unlockedIds.add(id);
    }
    if (completedIds.has(id)) unlockedIds.add(id);
  }

  const firstLevelChapter = chapters.find((c) => c.levelId === currentLevelId);
  if (firstLevelChapter) {
    const firstLes = lessons.find((l) => l.chapterId === firstLevelChapter.id);
    if (firstLes) unlockedIds.add(firstLes.id);
  }

  return { completedIds, unlockedIds };
}
