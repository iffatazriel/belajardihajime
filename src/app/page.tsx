import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Star,
  Zap,
  Wifi,
  RotateCw,
} from "lucide-react";
import { HeroPathFinder } from "@/components/landing/HeroPathFinder";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-[#151313]">
      {/* Clean Minimal Navbar */}
      <header className="sticky top-0 z-30 border-b border-[#151313]/8 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center">
            <img
              src="/icon/logo-hajime.svg"
              alt="Hajime — Belajar Bahasa Jepang"
              className="h-9 w-auto"
            />
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[#151313]/70 md:flex">
            <a href="#kurikulum" className="hover:text-[#151313]">
              Kurikulum
            </a>
            <a href="#alur" className="hover:text-[#151313]">
              Alur Belajar
            </a>
            <Link href="/login" className="hover:text-[#151313]">
              Dashboard
            </Link>
            <a href="#keunggulan" className="hover:text-[#151313]">
              Keunggulan
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-full border border-[#151313]/15 bg-white px-4 py-2 text-xs font-semibold text-[#151313] transition-colors hover:bg-[#f7f7f5]"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1 rounded-full bg-[#ff5734] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#e54726]"
            >
              Mulai Belajar <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Sub-header Trust Metrics Strip */}
      <div className="border-b border-[#151313]/6 bg-[#f7f7f5]/70">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-8 gap-y-2 px-4 py-2.5 text-xs font-medium text-[#151313]/75">
          <span className="inline-flex items-center gap-1.5">
            <GraduationCap className="h-3.5 w-3.5 text-[#ff5734]" />
            <strong className="text-[#151313]">Level 0 → N5</strong> terstruktur
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-[#be94f5]" />
            <strong className="text-[#151313]">Studio Kana + N5</strong> beraudio
          </span>
          <span className="inline-flex items-center gap-1.5">
            <RotateCw className="h-3.5 w-3.5 text-[#151313]" />
            <strong className="text-[#151313]">Review 1–30 hari</strong> otomatis
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Wifi className="h-3.5 w-3.5 text-[#f5b000]" />
            <strong className="text-[#151313]">Video 360p</strong> hemat kuota 4G
          </span>
        </div>
      </div>

      {/* Centered Airy Hero Section (Reference 2 inspired) */}
      <section className="relative overflow-hidden bg-white px-4 pb-16 pt-14 sm:px-6 sm:pt-20">
        {/* Subtle accent dots */}
        <span className="pointer-events-none absolute left-[14%] top-24 hidden h-2.5 w-2.5 rotate-45 rounded-xs bg-[#be94f5] lg:block" />
        <span className="pointer-events-none absolute right-[16%] top-20 hidden h-2.5 w-2.5 rotate-45 rounded-xs bg-[#ff5734] lg:block" />
        <span className="pointer-events-none absolute left-[10%] bottom-28 hidden h-2 w-2 rounded-full bg-[#fccc42] lg:block" />

        <div className="relative mx-auto max-w-5xl text-center">
          {/* Floating Left Proof Card (desktop only) */}
          <div className="pointer-events-none absolute -left-2 bottom-10 hidden w-44 -rotate-3 rounded-2xl border border-[#151313]/8 bg-white p-3.5 text-left shadow-[0_12px_32px_-12px_rgba(21,19,19,0.14)] xl:block">
            <div className="flex items-center gap-0.5 text-[#fccc42]">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-current" />
              ))}
            </div>
            <p className="mt-1.5 text-xs font-bold text-[#151313]">
              Syarat Lulus 80%
            </p>
            <p className="text-[11px] text-[#151313]/55">
              Naik tahap hanya jika paham
            </p>
          </div>

          {/* Floating Right Proof Card (desktop only) */}
          <div className="pointer-events-none absolute -right-2 bottom-12 hidden w-48 rotate-3 rounded-2xl border border-[#151313]/8 bg-white p-3.5 text-left shadow-[0_12px_32px_-12px_rgba(21,19,19,0.14)] xl:block">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#be94f5]/30 text-xs font-bold text-[#151313]">
                R
              </span>
              <div>
                <p className="text-xs font-bold text-[#151313]">Rizky · N5</p>
                <p className="text-[10px] text-[#151313]/55">Try Out 150 / 180</p>
              </div>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#f7f7f5]">
              <div className="h-full w-4/5 rounded-full bg-[#ff5734]" />
            </div>
          </div>

          <h1 className="mx-auto max-w-3xl font-display text-4xl font-bold leading-[1.12] tracking-tight text-[#151313] sm:text-6xl">
            Belajar <span className="text-[#151313]/35">terstruktur</span>
            <br />
            Lulus JLPT <span className="text-[#ff5734]">lebih cepat</span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-[#151313]/65 sm:text-base">
            Platform belajar bahasa Jepang gratis dengan peta belajar harian,
            kuis pengunci pelajaran, review berulang, dan try out format JLPT —
            fleksibel dari mana saja.
          </p>

          {/* Interactive Quick-Start Path Finder */}
          <HeroPathFinder />

          {/* Target Standards Strip */}
          <div className="mx-auto mt-14 flex max-w-4xl flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs font-bold tracking-wide text-[#151313]/45">
            <span>JLPT N5</span>
            <span className="text-[#be94f5]">•</span>
            <span>JLPT N4</span>
            <span className="text-[#ff5734]">•</span>
            <span>JFT-BASIC A2</span>
            <span className="text-[#fccc42]">•</span>
            <span>TOKUTEI GINOU (SSW)</span>
            <span className="text-[#be94f5]">•</span>
            <span>GINOU JISSHUU</span>
          </div>
        </div>
      </section>

      {/* Dark Rounded 3-Steps Block (Reference 2 Dark Obsidian Section) */}
      <section id="alur" className="px-4 pb-16 sm:px-6">
        <div className="mx-auto max-w-6xl rounded-[2rem] bg-[#151313] px-6 py-14 text-white sm:px-12 sm:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-bold leading-tight sm:text-5xl">
              Dari <span className="text-[#ff5734]">nol</span> sampai siap
              ujian dalam{" "}
              <span className="inline-flex items-center gap-1.5 text-[#fccc42]">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#fccc42] text-[#151313] sm:h-10 sm:w-10">
                  <Zap className="h-4 w-4 fill-current sm:h-5 sm:w-5" />
                </span>
                3 langkah
              </span>
            </h2>
            <p className="mt-3 text-xs text-white/60 sm:text-sm">
              Alur teruji ala LPK — setiap peserta selalu tahu apa yang harus
              dikerjakan hari ini.
            </p>
          </div>

          {/* 3 Staggered Elevated Step Cards */}
          <div className="mt-12 grid gap-5 lg:grid-cols-3 lg:items-start">
            {/* Step 1 */}
            <div className="rounded-3xl border border-white/10 bg-white/[0.05] p-6 transition-colors hover:border-[#be94f5]/50">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#be94f5]/20 font-display text-sm font-bold text-[#be94f5]">
                01
              </span>
              <h3 className="mt-5 font-display text-lg font-bold text-white">
                Tes Penempatan
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-white/65">
                Tentukan level awal (Dasar atau N5) dan target waktu belajar
                harianmu. Boleh langsung mulai dari nol (Hiragana & Katakana).
              </p>
            </div>

            {/* Step 2 (staggered down on lg) */}
            <div className="rounded-3xl border border-white/10 bg-white/[0.05] p-6 transition-colors hover:border-[#ff5734]/50 lg:mt-10">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#ff5734]/20 font-display text-sm font-bold text-[#ff5734]">
                02
              </span>
              <h3 className="mt-5 font-display text-lg font-bold text-white">
                Pelajaran & Review Harian
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-white/65">
                Tonton video hemat kuota, dengarkan kosakata, lalu lulus kuis
                minimal 80% untuk membuka pelajaran berikutnya. Soal salah masuk
                review 1–30 hari.
              </p>
            </div>

            {/* Step 3 (staggered further on lg) */}
            <div className="rounded-3xl border border-white/10 bg-white/[0.05] p-6 transition-colors hover:border-[#fccc42]/50 lg:mt-20">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#fccc42]/20 font-display text-sm font-bold text-[#fccc42]">
                03
              </span>
              <h3 className="mt-5 font-display text-lg font-bold text-white">
                Ujian Bab & Try Out JLPT
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-white/65">
                Uji pemahaman lewat bank soal acak bertimer server, audio
                choukai 1x putar, dan pantau kesiapan ujian di rapor per
                kemampuan.
              </p>
            </div>
          </div>

          <div className="mt-12 text-center">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-[#151313] transition-transform hover:scale-[1.02] hover:bg-[#fccc42]"
            >
              Mulai Belajar Sekarang <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Kurikulum Band */}
      <section id="kurikulum" className="bg-[#f7f7f5] px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#151313] sm:text-4xl">
                Peta Kurikulum Terstruktur
              </h2>
              <p className="mt-2 max-w-xl text-sm text-[#151313]/65">
                Mulai dari Studio Hiragana &amp; Katakana interaktif, lalu lanjut
                ke pelajaran harian, review berulang, ujian bab, dan try out JLPT.
              </p>
            </div>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#ff5734] hover:underline"
            >
              Mulai Belajar Gratis <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {[
              {
                badge: "Level 0 · Tersedia",
                badgeColor: "bg-[#fccc42] text-[#151313]",
                title: "Dasar (Kana & Salam)",
                duration: "2–3 minggu",
                req: "Syarat lulus: Tes kana ≥ 90%",
                points: [
                  "Hiragana & Katakana lengkap",
                  "Salam & etika kerja Jepang",
                  "Angka dasar & pengenalan bunyi",
                ],
              },
              {
                badge: "Level 1 · Tersedia",
                badgeColor: "bg-[#ff5734] text-white",
                title: "JLPT N5 (Bertahap)",
                duration: "4–6 bulan",
                req: "Syarat lulus: Ujian level ≥ 70%",
                points: [
                  "Pola kalimat inti & kosakata beraudio",
                  "Latihan susun kalimat, isian & choukai",
                  "Try out skor perkiraan 180",
                ],
              },
              {
                badge: "Level 2 · Tahap Berikutnya",
                badgeColor: "bg-[#be94f5]/35 text-[#151313]",
                title: "JLPT N4 & Siap Kerja",
                duration: "5–8 bulan",
                req: "Fokus wawancara & budaya kerja",
                points: [
                  "25 bab tata bahasa N4 lanjutan",
                  "Jikoshoukai & simulasi mensetsu",
                  "Persiapan SSW / Tokutei Ginou",
                ],
              },
            ].map((lv) => (
              <div
                key={lv.title}
                className="flex flex-col justify-between rounded-3xl bg-white p-6"
              >
                <div>
                  <span
                    className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${lv.badgeColor}`}
                  >
                    {lv.badge}
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold text-[#151313]">
                    {lv.title}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-[#151313]/50">
                    Estimasi {lv.duration} · {lv.req}
                  </p>
                  <ul className="mt-4 space-y-2 text-xs text-[#151313]/75">
                    {lv.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ff5734]" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Keunggulan Strip */}
      <section id="keunggulan" className="bg-white px-4 py-14 sm:px-6">
        <div className="mx-auto grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              tag: "Hemat Kuota",
              color: "bg-[#fccc42]/25",
              title: "Video YouTube 360p–720p",
              desc: "Lanjut otomatis dari detik terakhir dengan pengatur kecepatan video.",
            },
            {
              tag: "Anti Drop Sinyal",
              color: "bg-[#be94f5]/25",
              title: "Auto-Save Ujian & Kuis",
              desc: "Jawaban aman di perangkat dan langsung sinkron ke server saat 4G kembali.",
            },
            {
              tag: "Terukur",
              color: "bg-[#ff5734]/15",
              title: "Rapor 5 Kemampuan",
              desc: "Pantau skor Kana, Kosakata, Tata Bahasa, Dokkai, dan Choukai mingguan.",
            },
            {
              tag: "Terpantau",
              color: "bg-[#151313]/8",
              title: "Panel Pengelola (/admin)",
              desc: "Deteksi otomatis peserta tidak aktif 3 hari atau gagal ujian bab 2x.",
            },
          ].map((item) => (
            <div key={item.title} className="rounded-3xl bg-[#f7f7f5] p-5">
              <span
                className={`inline-block rounded-full px-3 py-1 text-[11px] font-bold text-[#151313] ${item.color}`}
              >
                {item.tag}
              </span>
              <h3 className="mt-3 font-display text-base font-bold text-[#151313]">
                {item.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#151313]/65">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#151313]/8 bg-[#151313] px-4 py-10 text-white sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <img
              src="/icon/logo-hajime-dark.svg"
              alt="Hajime"
              className="h-8 w-auto"
            />
            <span className="text-xs text-white/45">@belajardihajime</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-white/55">
            <Link href="/privacy" className="hover:text-white transition-colors">
              Kebijakan Privasi
            </Link>
            <span>·</span>
            <Link href="/terms" className="hover:text-white transition-colors">
              Ketentuan Layanan
            </Link>
            <span>·</span>
            <span>belajardihajime.com</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
