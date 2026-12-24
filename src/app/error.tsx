"use client";

import Link from "next/link";
import { RotateCcw, Home } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f7f7f5] px-4 py-12 text-center">
      <div className="w-full max-w-md rounded-[2rem] bg-white p-8 shadow-[0_14px_40px_-20px_rgba(21,19,19,0.14)] space-y-5">
        <img
          src="/icon/logo-hajime.svg"
          alt="Hajime"
          className="mx-auto h-9 w-auto"
        />

        <div className="mx-auto inline-flex rounded-full bg-[#ff5734]/15 px-4 py-1.5 font-display text-xs font-bold text-[#ff5734]">
          Terjadi Gangguan Sementara
        </div>

        <div className="space-y-2">
          <h1 className="font-display text-2xl font-bold text-[#151313]">
            Maaf, halaman gagal dimuat
          </h1>
          <p className="text-xs leading-relaxed text-[#151313]/60">
            Coba muat ulang halaman ini. Jika koneksi baru saja terputus,
            progres belajarmu tetap tersimpan aman.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#ff5734] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#e54726]"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Coba Lagi
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#151313] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#151313]/85"
          >
            <Home className="h-3.5 w-3.5" /> Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
