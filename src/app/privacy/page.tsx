import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description:
    "Kebijakan privasi dan pengelolaan data pribadi pengguna Hajime (@belajardihajime) sesuai UU PDP.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#f7f7f5] text-[#151313]">
      <header className="border-b border-[#151313]/8 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="inline-flex items-center">
            <img
              src="/icon/logo-hajime.svg"
              alt="Hajime"
              className="h-8 w-auto"
            />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#f7f7f5] px-4 py-2 text-xs font-bold text-[#151313] hover:bg-[#151313] hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Beranda
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <article className="rounded-[2rem] bg-white p-6 sm:p-10 shadow-[0_14px_40px_-20px_rgba(21,19,19,0.1)] space-y-6">
          <div className="space-y-2 border-b border-[#151313]/8 pb-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fccc42]/45 px-3 py-1 text-xs font-bold text-[#151313]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#ff5734]" /> Kebijakan Privasi &amp; UU PDP
            </span>
            <h1 className="font-display text-2xl font-bold text-[#151313] sm:text-3xl">
              Kebijakan Privasi Hajime
            </h1>
            <p className="text-xs text-[#151313]/55">
              Berlaku untuk platform belajar bahasa Jepang Hajime (@belajardihajime)
            </p>
          </div>

          <section className="space-y-2 text-sm leading-relaxed text-[#151313]/80">
            <h2 className="font-display text-base font-bold text-[#151313]">
              1. Data yang Kami Kumpulkan
            </h2>
            <p>
              Saat kamu mendaftar atau masuk ke Hajime (termasuk melalui{" "}
              <strong>Google OAuth</strong>), kami hanya mengumpulkan data
              minimum yang dibutuhkan untuk menjalankan fitur belajar:
            </p>
            <ul className="list-disc space-y-1 pl-5 text-xs sm:text-sm">
              <li>
                <strong>Informasi akun dasar:</strong> Nama tampilan dan alamat
                email (dari formulir pendaftaran atau profil dasar Google
                `openid`, `email`, `profile`).
              </li>
              <li>
                <strong>Progres belajar:</strong> Posisi tontonan video materi,
                nilai kuis/ujian, jadwal review berulang (SRS), streak harian,
                dan level belajar aktif.
              </li>
              <li>
                <strong>Masukan sukarela:</strong> Pesan saran, kritik, atau
                request materi yang kamu kirimkan secara sadar melalui formulir
                masukan.
              </li>
            </ul>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-[#151313]/80">
            <h2 className="font-display text-base font-bold text-[#151313]">
              2. Penggunaan Data
            </h2>
            <p>
              Data akun dan progres belajarmu digunakan semata-mata untuk:
            </p>
            <ul className="list-disc space-y-1 pl-5 text-xs sm:text-sm">
              <li>Menyimpan kemajuan belajar, skor rapor, dan jadwal review harianmu.</li>
              <li>Mengamankan sesi login (cookie terenkripsi `httpOnly`) dan memproses reset kata sandi jika diminta.</li>
              <li>Meningkatkan kualitas materi dan soal latihan di Hajime.</li>
            </ul>
            <p>
              Kami <strong>tidak pernah menjual, menyewakan, atau membagikan</strong>{" "}
              data pribadimu kepada pihak ketiga untuk keperluan iklan.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-[#151313]/80">
            <h2 className="font-display text-base font-bold text-[#151313]">
              3. Penyimpanan &amp; Keamanan Data
            </h2>
            <p>
              Kata sandi disimpan dalam bentuk hash terenkripsi (bcrypt) dan
              tidak dapat dibaca oleh siapa pun termasuk pengelola. Koneksi
              aplikasi diamankan melalui HTTPS dan database cloud terproteksi.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-[#151313]/80">
            <h2 className="font-display text-base font-bold text-[#151313]">
              4. Hak Pengguna (UU Perlindungan Data Pribadi)
            </h2>
            <p>
              Kamu berhak mengakses, memperbarui, atau meminta penghapusan akun
              serta seluruh data progres belajarmu kapan saja dengan menghubungi
              pengelola Hajime melalui tab <strong>Saran &amp; Materi</strong>{" "}
              atau saluran resmi <strong>@belajardihajime</strong>.
            </p>
          </section>

          <div className="border-t border-[#151313]/8 pt-5 text-xs text-[#151313]/55 flex flex-wrap items-center justify-between gap-2">
            <span>Hajime (@belajardihajime)</span>
            <Link
              href="/terms"
              className="font-bold text-[#ff5734] hover:underline"
            >
              Baca Ketentuan Layanan →
            </Link>
          </div>
        </article>
      </main>
    </div>
  );
}
