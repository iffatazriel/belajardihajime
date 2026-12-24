"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Loader2,
  Shield,
  UserCheck,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const oauthErrorParam = searchParams.get("error");
  const oauthErrorMessage =
    oauthErrorParam === "google_not_configured"
      ? "Login Google belum aktif — isi GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET di file .env terlebih dahulu."
      : oauthErrorParam?.startsWith("google_")
        ? "Login dengan Google gagal atau dibatalkan. Silakan coba lagi."
        : "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(oauthErrorMessage);
  const [loading, setLoading] = useState(false);

  const showDemoLogin =
    process.env.NODE_ENV !== "production" ||
    process.env.NEXT_PUBLIC_SHOW_DEMO_LOGIN === "true";

  const submitLogin = async (loginEmail: string, loginPassword: string) => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal masuk.");
        setLoading(false);
        return;
      }
      router.push(data.redirectTo || "/app");
      router.refresh();
    } catch {
      setError("Koneksi bermasalah. Coba lagi.");
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitLogin(email, password);
  };

  return (
    <div className="grid min-h-screen bg-[#f7f7f5] lg:grid-cols-12">
      {/* Left Brand Showcase (Obsidian #151313) */}
      <div className="hidden flex-col justify-between bg-[#151313] p-10 text-white lg:col-span-5 lg:flex">
        <Link href="/" className="inline-flex items-center">
          <img
            src="/icon/logo-hajime-dark.svg"
            alt="Hajime"
            className="h-10 w-auto"
          />
        </Link>

        <div className="space-y-5">
          <span className="inline-block rounded-full bg-[#be94f5]/20 px-3.5 py-1 text-xs font-bold text-[#be94f5]">
            Kurikulum LPK Online
          </span>
          <h1 className="font-display text-4xl font-bold leading-tight">
            Lanjutkan target{" "}
            <span className="text-[#fccc42]">JLPT N5</span> hari ini.
          </h1>
          <ul className="space-y-2.5 text-sm text-white/70">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#ff5734]" /> Review
              berulang otomatis 1–30 hari
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#fccc42]" /> Materi video
              hemat kuota 360p
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#be94f5]" /> Simulasi try
              out skor 180
            </li>
          </ul>
        </div>

        <p className="text-xs text-white/45">
          Hajime (@belajardihajime) · Belajar bahasa Jepang terstruktur dari nol.
        </p>
      </div>

      {/* Right Login Form */}
      <div className="flex items-center justify-center px-4 py-10 lg:col-span-7">
        <div className="w-full max-w-md space-y-6">
          <div className="lg:hidden">
            <Link href="/" className="inline-flex items-center">
              <img
                src="/icon/logo-hajime.svg"
                alt="Hajime"
                className="h-9 w-auto"
              />
            </Link>
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold text-[#151313]">
              Masuk ke Akun
            </h2>
            <p className="mt-1 text-sm text-[#151313]/60">
              {showDemoLogin
                ? "Gunakan akunmu atau pilih akses cepat demo di bawah."
                : "Masuk untuk melanjutkan belajar bahasa Jepang di Hajime."}
            </p>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-[0_12px_40px_-20px_rgba(21,19,19,0.12)]">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#151313]">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full rounded-2xl border-2 border-[#151313]/10 bg-[#f7f7f5] px-4 py-3 text-sm font-medium outline-none focus:border-[#ff5734] focus:bg-white"
                />
              </div>
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="block text-xs font-bold text-[#151313]">
                    Kata Sandi
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-semibold text-[#ff5734] hover:underline"
                  >
                    Lupa kata sandi?
                  </Link>
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-2xl border-2 border-[#151313]/10 bg-[#f7f7f5] px-4 py-3 text-sm font-medium outline-none focus:border-[#ff5734] focus:bg-white"
                />
              </div>

              {error && (
                <p className="rounded-xl bg-[#ff5734]/12 px-3.5 py-2.5 text-xs font-semibold text-[#ff5734]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#ff5734] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#e54726] disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    Masuk <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            {/* Google OAuth */}
            <div className="mt-4">
              <div className="relative my-4 flex items-center">
                <div className="flex-grow border-t border-[#151313]/10" />
                <span className="mx-3 shrink text-[11px] font-semibold text-[#151313]/45">
                  atau
                </span>
                <div className="flex-grow border-t border-[#151313]/10" />
              </div>
              <a
                href="/api/auth/google"
                className="flex w-full items-center justify-center gap-2.5 rounded-full border-2 border-[#151313]/12 bg-white px-5 py-2.5 text-xs font-bold text-[#151313] transition-colors hover:bg-[#f7f7f5]"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                  />
                  <path
                    fill="#34A853"
                    d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                  />
                </svg>
                Lanjutkan dengan Google
              </a>
            </div>

            {/* Quick Demo Accounts (automatically hidden in production) */}
            {showDemoLogin && (
            <div className="mt-6 border-t border-[#151313]/8 pt-5">
              <p className="mb-3 text-xs font-bold text-[#151313]/50">
                Akses Cepat Demo (Mode Development)
              </p>
              <div className="grid gap-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => submitLogin("peserta@lpk.id", "peserta123")}
                  className="flex items-center justify-between rounded-2xl bg-[#f7f7f5] px-4 py-3 text-left text-xs font-semibold text-[#151313] transition-colors hover:bg-[#fccc42]/30"
                >
                  <span className="flex items-center gap-2.5">
                    <UserCheck className="h-4 w-4 text-[#ff5734]" />
                    Peserta Aktif (Rizky · N5)
                  </span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold">
                    /app
                  </span>
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => submitLogin("baru@lpk.id", "peserta123")}
                  className="flex items-center justify-between rounded-2xl bg-[#f7f7f5] px-4 py-3 text-left text-xs font-semibold text-[#151313] transition-colors hover:bg-[#be94f5]/25"
                >
                  <span className="flex items-center gap-2.5">
                    <Sparkles className="h-4 w-4 text-[#be94f5]" />
                    Peserta Baru (Tes Penempatan)
                  </span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold">
                    /placement
                  </span>
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => submitLogin("admin@lpk.id", "admin123")}
                  className="flex items-center justify-between rounded-2xl bg-[#151313] px-4 py-3 text-left text-xs font-semibold text-white transition-opacity hover:opacity-90"
                >
                  <span className="flex items-center gap-2.5">
                    <Shield className="h-4 w-4 text-[#fccc42]" />
                    Admin Pengelola
                  </span>
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-[#fccc42]">
                    /admin
                  </span>
                </button>
              </div>
            </div>
            )}
          </div>

          <p className="text-center text-xs text-[#151313]/60">
            Belum punya akun?{" "}
            <Link
              href="/register"
              className="font-bold text-[#ff5734] hover:underline"
            >
              Daftar sekarang
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginFormContent />
    </Suspense>
  );
}
