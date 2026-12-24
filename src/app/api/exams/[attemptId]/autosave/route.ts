import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { store } from "@/lib/store";

export async function POST(
  request: Request,
  context: { params: Promise<{ attemptId: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { attemptId } = await context.params;
  const body = await request.json();
  const attempt = await store.saveAttemptState(
    session.userId,
    attemptId,
    body.answers || {},
    body.audioPlayed
  );

  if (!attempt) {
    return NextResponse.json(
      { error: "Percobaan tidak ditemukan atau sudah selesai." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    savedAt: new Date().toISOString(),
    expiresAt: attempt.expiresAt,
  });
}
