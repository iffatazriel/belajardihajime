"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, LockKeyhole, Loader2 } from "lucide-react";

export default function ResetPasswordPage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("Kata sandi minimal 6 karakter.");
      return;
    }
    if (password !== confirm) {
      setError("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: params.token, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mereset kata sandi.");
      } else {
        setDone(true);
        setTimeout(() => router.push("/login"), 2000);
      }
    } catch {
      setError("Koneksi bermasalah. Coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f7f7f5] px-4 py-10">
      <div className="w-full max-w-md animate-page-in">
        <div className="rounded-3xl bg-white p-6 sm:p-8 shadow-[0_12px_40px_-20px_rgba(21,19,19,0.12)] space-y-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#be94f5]/30 text-[#151313]">
            <LockKeyhole className="h-6 w-6" />
          </div>

          <div>
            <h1 className="font-display text-2xl font-bold text-[#151313]">
              Buat Kata Sandi Baru
            </h1>
            <p className="mt-1 text-xs text-[#151313]/60">
              Masukkan kata sandi baru minimal 6 karakter untuk akunmu.
            </p>
          </div>

          {!done ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#151313]">
                  Kata Sandi Baru
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full rounded-2xl border-2 border-[#151313]/10 bg-[#f7f7f5] px-4 py-3 text-sm font-medium outline-none focus:border-[#ff5734] focus:bg-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#151313]">
                  Ulangi Kata Sandi Baru
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Ketik ulang kata sandi"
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
                    Simpan Kata Sandi Baru <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-4 rounded-2xl bg-emerald-50 p-5 text-center text-xs text-emerald-950">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
              <p className="font-bold">Kata sandi berhasil diperbarui!</p>
              <p>Mengalihkan ke halaman masuk...</p>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#151313] px-5 py-2 font-bold text-white"
              >
                Masuk Sekarang <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
