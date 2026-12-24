import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { store } from "@/lib/store";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return NextResponse.json(await store.getAdminOverview());
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { action } = body as { action: string };

  switch (action) {
    case "create_chapter": {
      const chapter = await store.createChapter(body.data);
      return NextResponse.json({ chapter });
    }
    case "update_chapter": {
      const chapter = await store.updateChapter(body.id, body.data);
      return NextResponse.json({ chapter });
    }
    case "delete_chapter": {
      await store.deleteChapter(body.id);
      return NextResponse.json({ ok: true });
    }
    case "create_lesson": {
      const lesson = await store.createLesson(body.data);
      return NextResponse.json({ lesson });
    }
    case "update_lesson": {
      const lesson = await store.updateLesson(body.id, body.data);
      return NextResponse.json({ lesson });
    }
    case "delete_lesson": {
      await store.deleteLesson(body.id);
      return NextResponse.json({ ok: true });
    }
    case "add_vocab": {
      const vocab = await store.addLessonVocab(body.lessonId, body.data);
      return NextResponse.json({ vocab });
    }
    case "delete_vocab": {
      await store.deleteLessonVocab(body.lessonId, body.vocabId);
      return NextResponse.json({ ok: true });
    }
    case "add_grammar": {
      const grammar = await store.addLessonGrammar(body.lessonId, body.data);
      return NextResponse.json({ grammar });
    }
    case "delete_grammar": {
      await store.deleteLessonGrammar(body.lessonId, body.grammarId);
      return NextResponse.json({ ok: true });
    }
    case "create_question": {
      const question = await store.createQuestion(body.data);
      return NextResponse.json({ question });
    }
    case "delete_question": {
      await store.deleteQuestion(body.id);
      return NextResponse.json({ ok: true });
    }
    case "create_cohort": {
      const cohort = await store.createCohort(body.data);
      return NextResponse.json({ cohort });
    }
    case "create_announcement": {
      const announcement = await store.createAnnouncement({
        ...body.data,
        createdBy: session.userId,
      });
      return NextResponse.json({ announcement });
    }
    default:
      return NextResponse.json(
        { error: "Aksi admin tidak dikenal." },
        { status: 400 }
      );
  }
}
