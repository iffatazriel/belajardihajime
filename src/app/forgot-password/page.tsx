"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, KeyRound, Loader2 } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    message: string;
    devResetUrl?: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal memproses permintaan.");
      } else {
        setResult({
          message: data.message,
          devResetUrl: data.devResetUrl,
        });
      }
    } catch {
      setError("Koneksi bermasalah. Coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f7f7f5] px-4 py-10">
      <div className="w-full max-w-md space-y-6 animate-page-in">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#151313]/60 hover:text-[#151313]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Halaman Masuk
        </Link>

        <div className="rounded-3xl bg-white p-6 sm:p-8 shadow-[0_12px_40px_-20px_rgba(21,19,19,0.12)] space-y-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fccc42]/40 text-[#151313]">
            <KeyRound className="h-6 w-6" />
          </div>

          <div>
            <h1 className="font-display text-2xl font-bold text-[#151313]">
              Lupa Kata Sandi?
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-[#151313]/60">
              Masukkan email akunmu. Kami akan menyiapkan tautan aman untuk
              membuat kata sandi baru (berlaku 1 jam).
            </p>
          </div>

          {!result ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#151313]">
                  Email Terdaftar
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

              {error && (
                <p className="rounded-xl bg-[#ff5734]/12 px-3.5 py-2.5 text-xs font-semibold text-[#ff5734]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#ff5734] px-5 py-3 text-sm font-bold text-white hover:bg-[#e54726] disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    Kirim Tautan Reset <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-4 rounded-2xl bg-[#f7f7f5] p-4 text-xs">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <p className="font-semibold text-[#151313]">{result.message}</p>
              </div>
              {result.devResetUrl && (
                <div className="space-y-2 border-t border-[#151313]/10 pt-3">
                  <p className="text-[11px] font-bold text-[#151313]/55">
                    Tautan Reset (Mode Preview):
                  </p>
                  <Link
                    href={result.devResetUrl}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#151313] px-4 py-2.5 font-bold text-white hover:bg-[#ff5734]"
                  >
                    Buka Halaman Reset Kata Sandi <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
