import { NextResponse } from "next/server";
import { z } from "zod";
import { store } from "@/lib/store";

const forgotSchema = z.object({
  email: z.string().email("Format email tidak valid."),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = forgotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Email tidak valid." },
        { status: 400 }
      );
    }

    const result = await store.createPasswordResetToken(parsed.data.email);

    // Always return generic success message to prevent email enumeration
    if (!result) {
      return NextResponse.json({
        ok: true,
        message:
          "Jika email terdaftar, tautan reset kata sandi telah dikirim (berlaku 1 jam).",
      });
    }

    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
      new URL(request.url).origin;
    const resetUrl = `${baseUrl}/reset-password/${result.token}`;

    const resendKey = process.env.RESEND_API_KEY?.trim();
    if (resendKey) {
      const from =
        process.env.EMAIL_FROM || "Hajime <onboarding@resend.dev>";
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [result.user.email],
          subject: "Reset Kata Sandi — Hajime",
          html: `
            <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
              <h2>Reset Kata Sandi Hajime</h2>
              <p>Halo ${result.user.name},</p>
              <p>Klik tombol di bawah untuk membuat kata sandi baru (berlaku selama 1 jam):</p>
              <p style="margin: 24px 0;">
                <a href="${resetUrl}" style="background:#ff5734;color:#fff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:bold;">
                  Buat Kata Sandi Baru
                </a>
              </p>
              <p style="font-size:12px;color:#666;">Abaikan email ini jika kamu tidak meminta reset kata sandi.</p>
            </div>
          `,
        }),
      });

      return NextResponse.json({
        ok: true,
        emailSent: true,
        message:
          "Tautan reset kata sandi telah dikirim ke email kamu (berlaku 1 jam).",
      });
    }

    // Fallback when RESEND_API_KEY is not configured yet: expose preview link for testing
    return NextResponse.json({
      ok: true,
      emailSent: false,
      devResetUrl: resetUrl,
      message:
        "RESEND_API_KEY belum diisi di .env — gunakan tautan langsung di bawah untuk menguji reset kata sandi.",
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal memproses permintaan reset kata sandi." },
      { status: 500 }
    );
  }
}
