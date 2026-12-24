import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { store } from "@/lib/store";

export async function POST(
  request: Request,
  context: { params: Promise<{ lessonId: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { lessonId } = await context.params;
  const body = await request.json();
  const lastWatchedSec = Number(body.lastWatchedSec) || 0;
  const progress = await store.saveVideoProgress(
    session.userId,
    lessonId,
    lastWatchedSec
  );
  return NextResponse.json({ progress });
}
