import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { store } from "@/lib/store";

const feedbackSchema = z.object({
  category: z.enum(["saran", "materi", "bug"]).default("saran"),
  message: z
    .string()
    .trim()
    .min(5, "Tuliskan masukan minimal 5 karakter.")
    .max(1000, "Masukan maksimal 1000 karakter."),
});

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = feedbackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Masukan tidak valid." },
        { status: 400 }
      );
    }

    const saved = await store.createFeedback({
      userId: session.userId,
      userName: session.name,
      userEmail: session.email,
      category: parsed.data.category,
      message: parsed.data.message,
    });

    return NextResponse.json({ ok: true, feedback: saved });
  } catch {
    return NextResponse.json(
      { error: "Gagal mengirim masukan. Pastikan tabel sudah disinkronkan (npm run db:sync)." },
      { status: 500 }
    );
  }
}
