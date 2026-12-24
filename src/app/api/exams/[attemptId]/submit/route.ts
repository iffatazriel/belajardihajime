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
  const result = await store.submitExamAttempt(
    session.userId,
    attemptId,
    body.answers || {}
  );

  if (!result) {
    return NextResponse.json(
      { error: "Percobaan ujian tidak ditemukan." },
      { status: 404 }
    );
  }

  return NextResponse.json(result);
}
