import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { store } from "@/lib/store";
import { setSessionCookie } from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Email atau kata sandi tidak valid." },
        { status: 400 }
      );
    }

    const user = await store.findUserByEmail(parsed.data.email);
    if (!user || !bcrypt.compareSync(parsed.data.password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Email atau kata sandi salah." },
        { status: 401 }
      );
    }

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
        placementDone: user.placementDone,
      },
      redirectTo:
        user.role === "admin"
          ? "/admin"
          : user.placementDone
            ? "/app"
            : "/app/placement",
    });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan saat masuk." },
      { status: 500 }
    );
  }
}
