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

    const resendKey = process.env.RESEND_API_KEY?.trim();
    const isProd = process.env.NODE_ENV === "production";

    if (!resendKey && isProd) {
      return NextResponse.json(
        {
          error:
            "Layanan reset kata sandi via email belum aktif. Silakan masuk dengan Google atau hubungi admin Hajime.",
        },
        { status: 503 }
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

    if (resendKey) {
      const from =
        process.env.EMAIL_FROM || "Hajime <onboarding@resend.dev>";
      const mailRes = await fetch("https://api.resend.com/emails", {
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

      if (!mailRes.ok) {
        return NextResponse.json(
          { error: "Gagal mengirim email reset kata sandi. Coba lagi nanti." },
          { status: 502 }
        );
      }

      return NextResponse.json({
        ok: true,
        emailSent: true,
        message:
          "Tautan reset kata sandi telah dikirim ke email kamu (berlaku 1 jam).",
      });
    }

    // Development-only fallback when RESEND_API_KEY is not configured yet
    return NextResponse.json({
      ok: true,
      emailSent: false,
      devResetUrl: resetUrl,
      message:
        "Mode Development: RESEND_API_KEY belum diisi — gunakan tautan langsung di bawah untuk menguji reset kata sandi.",
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal memproses permintaan reset kata sandi." },
      { status: 500 }
    );
  }
}
