# PRD Platform Belajar Bahasa Jepang (LPK Online)

Dec 24, 2026 · @juliand

## Ringkasan

Platform web untuk belajar bahasa Jepang dengan alur terstruktur ala LPK, dari nol sampai N4 dan siap kerja, dengan waktu belajar fleksibel.

### Masalah

- LPK tatap muka menuntut jadwal tetap, dan sering mengharuskan pindah domisili.
- Belajar mandiri lewat aplikasi atau video tidak punya urutan, pengawasan, dan standar kelulusan yang jelas.
- Peserta sulit tahu apakah dirinya sudah siap ikut ujian.

### Tujuan

1. Peserta selalu tahu apa yang harus dikerjakan hari ini.
2. Peserta hanya naik tahap setelah terbukti paham.
3. Kesiapan ujian terlihat per kemampuan, lewat try out dan rapor.
4. Admin bisa menemukan peserta yang tertinggal tanpa memeriksa satu per satu.

## Pengguna dan ruang lingkup

| Peran | Profil | Kebutuhan utama |
| --- | --- | --- |
| Peserta pemula | Lulusan SMA/SMK, ingin kerja di Jepang | Alur jelas, penjelasan bahasa Indonesia, hemat kuota |
| Peserta sambil kerja atau kuliah | Waktu belajar terbatas | Sesi pendek, jadwal fleksibel |
| Admin (pengelola) | Pengelola kurikulum dan operasional | Kelola materi, soal, angkatan, pantau peserta tertinggal |

| Masuk MVP | Ditunda | Di luar cakupan |
| --- | --- | --- |
| Level 0 dan N5 | N4 dan modul siap kerja | N2 dan N1 |
| Video, latihan, kuis, ujian bab, try out | Pembayaran dan langganan, simulasi wawancara, materi SSW per bidang | Penyaluran kerja dan pengurusan visa |
| Review berulang, rapor, panel admin | Aplikasi native, mode offline | Ujian resmi JLPT/JFT |
| Studio Hiragana & Katakana interaktif | — | Kelas live Zoom, forum publik |

## Alur belajar dan kurikulum

*Diagram: Peserta naik level hanya jika lulus (alur belajar per level)*

+ Tes penempatan dan peta belajar
+ Harian · Review, materi, latihan, kuis
+ Per bab · Ujian bab dan remedial topik lemah
+ Akhir level: try out · Analisis kelemahan
+ Ujian kelulusan level
+ Naik level dan sertifikat
+ Tes penempatan dan peta belajar → Harian
+ Harian → Per bab
+ Per bab → Akhir level: try out
+ Akhir level: try out → Ujian kelulusan level
+ Ujian kelulusan level → Naik level dan sertifikat: lulus
+ Ujian kelulusan level → Per bab: belum lulus: · remedial

| Level | Isi | Estimasi belajar | Syarat lulus |
| --- | --- | --- | --- |
| 0. Dasar | Hiragana, katakana, salam, angka | 2–3 minggu | Tes kana minimal 90% |
| 1. N5 | 25 bab, kosakata, kanji dasar, choukai | 4–6 bulan | Ujian level |
| 2. N4 | 25 bab lanjutan | 4–6 bulan | Ujian level |
| 3. Siap kerja | Jikoshoukai, mensetsu, budaya kerja, materi SSW | 1–2 bulan | Simulasi wawancara |

Estimasi mengasumsikan belajar 1–2 jam per hari dan perlu divalidasi saat beta.

Satu bab berisi 5 pelajaran harian, 1 sesi review, dan 1 ujian bab. Tiap pelajaran memuat video 10–15 menit, daftar kosakata beraudio, pola kalimat, latihan, dan kuis.

## Kebutuhan fungsional

P0 wajib ada di MVP, P1 menyusul setelah beta, P2 nanti.

| ID | Fitur | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| F01 | Daftar dan login | Email atau Google, reset kata sandi | P0 |
| F02 | Tes penempatan | Hasil menentukan level awal; boleh mulai dari nol | P0 |
| F03 | Dashboard harian | Menampilkan tugas hari ini, progres, streak | P0 |
| F04 | Pemutar materi | Kecepatan diatur, lanjut dari posisi terakhir, kualitas rendah tersedia | P0 |
| F05 | Latihan | Pilihan ganda, susun kalimat, isian, choukai | P0 |
| F06 | Kuis dan kunci pelajaran | Pelajaran berikut terbuka setelah nilai memenuhi | P0 |
| F07 | Review berulang | Item salah muncul lagi dengan jeda 1, 3, 7, 14, 30 hari | P0 |
| F08 | Ujian bab | Bank soal diacak, berwaktu, pembahasan setelah selesai | P0 |
| F09 | Try out | Bagian dan timer meniru format JLPT, audio diputar sekali | P0 |
| F10 | Rapor | Skor per kemampuan dan tren mingguan | P0 |
| F11 | Panel admin | Kelola bab, video, soal, angkatan, pantau peserta tertinggal, pengumuman | P0 |
| F12 | Studio Hiragana & Katakana | Tabel lengkap 46 huruf + dakuten, audio, mnemonik, kanvas tulis, dan drill | P0 |
| F13 | Rekam suara | Peserta merekam latihan pelafalan untuk evaluasi | P1 |
| F14 | Pembayaran dan langganan | Transfer, QRIS, e-wallet lewat payment gateway (setelah core siap) | P1 |
| F15 | Sertifikat internal | PDF dengan kode verifikasi | P1 |
| F16 | Simulasi wawancara | Bank pertanyaan mensetsu dan panduan penilaian | P2 |

### Alur utama peserta

1. Daftar, ikut tes penempatan, pilih target belajar harian.
2. Buka dashboard, kerjakan review, lalu pelajaran hari ini.
3. Jika kuis gagal, lihat pembahasan dan ulang dengan soal acak.
4. Selesaikan ujian bab, lanjut sampai try out dan ujian level.

## Aturan penilaian

Angka di bawah adalah usulan awal yang bisa diatur admin.

| Penilaian | Syarat lulus | Kalau gagal |
| --- | --- | --- |
| Kuis harian | 80% | Ulang langsung dengan soal acak |
| Ujian bab | 75% | Remedial topik lemah, ulang setelah 24 jam |
| Try out | Tidak ada, sebagai diagnosis | Rekomendasi materi otomatis |
| Ujian level | 70% total dan minimal 50% tiap bagian | Remedial wajib, ulang setelah 7 hari |

Try out N5 dan N4 memakai pola skor JLPT: total 180, dengan batas lulus total dan per bagian. Skor di platform hanya perkiraan, karena JLPT asli memakai penskalaan skor.

- Streak bertambah jika review dan minimal satu kuis selesai pada hari itu.
- Peserta ditandai tertinggal jika tidak aktif 3 hari atau gagal ujian bab dua kali.

## Kebutuhan non-fungsional dan teknis

| Aspek | Target |
| --- | --- |
| Perangkat | Mobile-first, layar mulai 360 px |
| Kecepatan | Halaman utama tampil di bawah 3 detik pada 4G |
| Ketersediaan | 99,5% per bulan |
| Kapasitas awal | 500 peserta aktif bersamaan |
| Keamanan | HTTPS, kata sandi di-hash, akses sesuai peran |
| Privasi | Persetujuan data dan rekaman suara sesuai UU PDP |
| Integritas ujian | Soal dan urutan diacak, timer dihitung di server |
| Jawaban | Tersimpan otomatis saat koneksi putus |

### Stack teknis (MVP)

| Komponen | Pilihan | Catatan |
| --- | --- | --- |
| Aplikasi web | Next.js (App Router) + TypeScript | Dua area utama: `/app` (peserta) dan `/admin` (pengelola) |
| UI dan styling | Tailwind CSS + shadcn/ui | Mobile-first mulai 360 px |
| Database dan ORM | PostgreSQL (Supabase/Neon) + Drizzle ORM | Relasional untuk kurikulum, ujian, dan review |
| Video pembelajaran | YouTube Embed (`youtube-nocookie.com`) | Adaptif 144p–720p gratis, hemat kuota 4G, auto-resume detik terakhir |
| Storage audio | Supabase Storage (atau Cloudflare R2) | Audio kosakata & choukai hasil ElevenLabs / Gemini TTS |

### Data inti

| Entitas | Isi pokok |
| --- | --- |
| Pengguna | Peran (`peserta`, `admin`), angkatan, level |
| Kurikulum | Level, bab, pelajaran, materi |
| Soal | Tipe, kemampuan, tingkat kesulitan, pembahasan |
| Percobaan | Jawaban, skor, waktu (timer server) |
| Item review | Jadwal ulang per peserta |
| Langganan | Paket, status bayar *(ditunda ke P1)* |
