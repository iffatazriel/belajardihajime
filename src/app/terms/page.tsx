import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, FileText } from "lucide-react";

export const metadata: Metadata = {
  title: "Ketentuan Layanan",
  description:
    "Syarat dan ketentuan penggunaan platform belajar bahasa Jepang Hajime (@belajardihajime).",
};

export default function TermsPage() {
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
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#be94f5]/25 px-3 py-1 text-xs font-bold text-[#151313]">
              <FileText className="h-3.5 w-3.5 text-[#151313]" /> Ketentuan Layanan
            </span>
            <h1 className="font-display text-2xl font-bold text-[#151313] sm:text-3xl">
              Ketentuan Layanan Hajime
            </h1>
            <p className="text-xs text-[#151313]/55">
              Dengan mendaftar dan menggunakan Hajime (@belajardihajime), kamu menyetujui ketentuan berikut.
            </p>
          </div>

          <section className="space-y-2 text-sm leading-relaxed text-[#151313]/80">
            <h2 className="font-display text-base font-bold text-[#151313]">
              1. Akses Belajar Gratis &amp; Dukungan Sukarela
            </h2>
            <p>
              Seluruh materi belajar dasar (Studio Hiragana &amp; Katakana,
              video materi, kosakata beraudio, pola kalimat, kuis harian,
              review berulang, dan simulasi try out JLPT) disediakan{" "}
              <strong>secara gratis</strong>. Dukungan donasi melalui Saweria
              atau QRIS bersifat sepenuhnya sukarela untuk membantu biaya server
              dan pengembangan materi baru.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-[#151313]/80">
            <h2 className="font-display text-base font-bold text-[#151313]">
              2. Penggunaan Akun yang Wajar
            </h2>
            <ul className="list-disc space-y-1 pl-5 text-xs sm:text-sm">
              <li>Jaga kerahasiaan akun dan kata sandi milikmu.</li>
              <li>Dilarang menyalahgunakan platform, melakukan spam, atau mencoba mengganggu keamanan sistem.</li>
              <li>Materi, soal latihan, dan audio yang dibuat oleh Hajime ditujukan untuk pembelajaran pribadi peserta.</li>
            </ul>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-[#151313]/80">
            <h2 className="font-display text-base font-bold text-[#151313]">
              3. Simulasi Ujian &amp; Hasil Belajar
            </h2>
            <p>
              Skor Try Out JLPT N5 di Hajime merupakan estimasi latihan untuk
              membantu persiapan belajarmu dan bukan sertifikat resmi JLPT dari
              Japan Foundation / JEES.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-[#151313]/80">
            <h2 className="font-display text-base font-bold text-[#151313]">
              4. Perubahan Layanan
            </h2>
            <p>
              Hajime terus dikembangkan secara bertahap. Kami dapat memperbarui
              materi, fitur, atau ketentuan layanan sewaktu-waktu demi
              kenyamanan belajar peserta.
            </p>
          </section>

          <div className="border-t border-[#151313]/8 pt-5 text-xs text-[#151313]/55 flex flex-wrap items-center justify-between gap-2">
            <span>Hajime (@belajardihajime)</span>
            <Link
              href="/privacy"
              className="font-bold text-[#ff5734] hover:underline"
            >
              Baca Kebijakan Privasi →
            </Link>
          </div>
        </article>
      </main>
    </div>
  );
}
