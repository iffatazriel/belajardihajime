import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { store } from "@/lib/store";
import { formatRemainingDuration } from "@/lib/exam-rules";
import type { ExamKind } from "@/types";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const kind = body.kind as ExamKind;
  const refId = String(body.refId || "");

  if (!kind || !refId) {
    return NextResponse.json(
      { error: "Parameter kind dan refId wajib diisi." },
      { status: 400 }
    );
  }

  // Enforce PRD cooldown: 24h after failing chapter_exam, 7 days after failing level_exam
  if (kind === "chapter_exam" || kind === "level_exam") {
    const cooldown = await store.getExamCooldownStatus(
      session.userId,
      kind,
      refId
    );
    if (cooldown.blocked) {
      return NextResponse.json(
        {
          error: `Masa remedial sedang aktif. Kamu dapat mengulang ujian ini dalam ${formatRemainingDuration(cooldown.remainingMs)}.`,
          cooldown,
        },
        { status: 429 }
      );
    }
  }

  const result = await store.startExamAttempt(session.userId, kind, refId);
  return NextResponse.json(result);
}
