import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { store } from "@/lib/store";
import { gradeQuestions } from "@/lib/scoring";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const questions = await store.getPlacementQuestions();
  return NextResponse.json({ questions });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const dailyTargetMinutes = Number(body.dailyTargetMinutes) || 60;

  if (body.startFromZero) {
    const user = await store.completePlacement(
      session.userId,
      "level-0",
      dailyTargetMinutes
    );
    return NextResponse.json({
      levelId: "level-0",
      scorePercent: 0,
      message: "Dimulai dari Level 0 (Dasar: Hiragana & Katakana).",
      user,
    });
  }

  const questions = await store.getPlacementQuestions();
  const answers: Record<string, string> = body.answers || {};
  const graded = gradeQuestions(questions, answers);

  const assignedLevel = graded.scorePercent >= 70 ? "level-n5" : "level-0";
  const user = await store.completePlacement(
    session.userId,
    assignedLevel,
    dailyTargetMinutes
  );

  return NextResponse.json({
    levelId: assignedLevel,
    scorePercent: graded.scorePercent,
    correctCount: graded.correctCount,
    total: graded.total,
    message:
      assignedLevel === "level-n5"
        ? "Kana & dasar sudah kuat! Kamu ditempatkan di Level 1 · JLPT N5."
        : "Kamu ditempatkan di Level 0 · Dasar agar fondasi Kana semakin mantap.",
    user,
  });
}
