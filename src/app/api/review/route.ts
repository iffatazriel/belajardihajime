import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { store } from "@/lib/store";
import { checkQuestionAnswer } from "@/lib/scoring";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const data = await store.getDueReviews(session.userId);
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { reviewItemId, questionId, answer } = body as {
    reviewItemId: string;
    questionId: string;
    answer: string;
  };

  const question = await store.getQuestionById(questionId);
  if (!question) {
    return NextResponse.json({ error: "Soal tidak ditemukan" }, { status: 404 });
  }

  const isCorrect = checkQuestionAnswer(question, answer);
  const updated = await store.submitReviewAnswer(
    session.userId,
    reviewItemId,
    isCorrect
  );

  return NextResponse.json({
    isCorrect,
    correctAnswer: question.payloadJson.correctAnswer,
    explanation: question.explanation,
    item: updated,
  });
}
