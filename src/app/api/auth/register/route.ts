import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { store } from "@/lib/store";
import { setSessionCookie } from "@/lib/auth";

const registerSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter"),
  email: z.string().email("Email tidak valid"),
  password: z.string().min(6, "Kata sandi minimal 6 karakter"),
  privacyAccepted: z.literal(true, {
    errorMap: () => ({
      message: "Kamu harus menyetujui kebijakan privasi (UU PDP) untuk mendaftar.",
    }),
  }),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pendaftaran tidak valid." },
        { status: 400 }
      );
    }

    const existing = await store.findUserByEmail(parsed.data.email);
    if (existing) {
      return NextResponse.json(
        { error: "Email sudah terdaftar. Silakan masuk." },
        { status: 409 }
      );
    }

    const passwordHash = bcrypt.hashSync(parsed.data.password, 10);
    const user = await store.createUser({
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
      role: "student",
    });

    await setSessionCookie({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      redirectTo: "/app/placement",
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal mendaftarkan akun." },
      { status: 500 }
    );
  }
}
