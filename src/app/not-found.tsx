import Link from "next/link";
import { ArrowLeft, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f7f7f5] px-4 py-12 text-center">
      <div className="w-full max-w-md rounded-[2rem] bg-white p-8 shadow-[0_14px_40px_-20px_rgba(21,19,19,0.14)] space-y-5">
        <Link href="/" className="inline-flex items-center justify-center">
          <img
            src="/icon/logo-hajime.svg"
            alt="Hajime"
            className="h-9 w-auto"
          />
        </Link>

        <div className="mx-auto inline-flex rounded-full bg-[#fccc42]/45 px-4 py-1.5 font-display text-sm font-bold text-[#151313]">
          404 · ページが見つかりません
        </div>

        <div className="space-y-2">
          <h1 className="font-display text-2xl font-bold text-[#151313]">
            Halaman tidak ditemukan
          </h1>
          <p className="text-xs leading-relaxed text-[#151313]/60">
            Tautan yang kamu buka mungkin sudah dipindahkan atau salah ketik.
            Yuk kembali ke beranda atau lanjut belajar di dashboard.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#151313] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#151313]/85"
          >
            <Home className="h-3.5 w-3.5" /> Beranda
          </Link>
          <Link
            href="/app"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#ff5734] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#e54726]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Ke Dashboard Belajar
          </Link>
        </div>
      </div>
    </div>
  );
}
