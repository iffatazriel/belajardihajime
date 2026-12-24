import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { store } from "@/lib/store";
import { parseYouTubeVideoId } from "@/lib/media";
import { computeCurriculumAccess } from "@/lib/curriculum";
import { LessonWorkspace } from "@/components/app/LessonWorkspace";
import { CourseSidebar } from "@/components/app/CourseSidebar";

export const dynamic = "force-dynamic";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { lessonId } = await params;
  const [detail, dash] = await Promise.all([
    store.getLessonDetail(lessonId, session.userId),
    store.getStudentDashboard(session.userId),
  ]);
  if (!detail) notFound();
  if (!dash) redirect("/login");

  const { unlockedIds } = computeCurriculumAccess({
    chapters: dash.chapters,
    lessons: dash.lessons,
    progressList: dash.progressList,
    currentLevelId: dash.user.currentLevelId,
  });

  const youtubeVideoId = parseYouTubeVideoId(detail.lesson.bunnyVideoId);

  return (
    <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
      {/* Main Lesson Workspace */}
      <div className="min-w-0 flex-1">
        <LessonWorkspace
          lesson={detail.lesson}
          chapter={detail.chapter}
          level={detail.level}
          progress={detail.progress}
          questions={detail.questions}
          nextLesson={detail.nextLesson}
          youtubeVideoId={youtubeVideoId}
        />
      </div>

      {/* Collapsible Course Curriculum Sidebar */}
      <CourseSidebar
        levels={dash.levels}
        chapters={dash.chapters}
        lessons={dash.lessons}
        progressList={dash.progressList}
        unlockedLessonIds={Array.from(unlockedIds)}
        activeLessonId={detail.lesson.id}
        currentLevelId={dash.user.currentLevelId}
      />
    </div>
  );
}
