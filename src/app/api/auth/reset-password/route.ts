import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { store } from "@/lib/store";

const resetSchema = z.object({
  token: z.string().min(10, "Token tidak valid."),
  password: z.string().min(6, "Kata sandi minimal 6 karakter."),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = resetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data tidak valid." },
        { status: 400 }
      );
    }

    const passwordHash = bcrypt.hashSync(parsed.data.password, 10);
    const ok = await store.resetPasswordWithToken(
      parsed.data.token,
      passwordHash
    );

    if (!ok) {
      return NextResponse.json(
        {
          error:
            "Tautan reset tidak valid atau sudah kedaluwarsa. Silakan minta tautan baru.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: "Kata sandi berhasil diperbarui! Silakan masuk dengan sandi baru.",
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal mereset kata sandi." },
      { status: 500 }
    );
  }
}
