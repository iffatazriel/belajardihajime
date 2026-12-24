# Logo Final Hajime — Opsi 8 Grid Kana

Dipilih lekkk pada 24 Desember 2026 untuk website belajardihajime.com, YouTube @belajardihajime, dan video materi.

## Makna
Grid 2x2 berisi kanji 始 (awal/mulai), hiragana あ, katakana ア, dan titik coral sebagai titik mulai. Langsung menunjukkan platform belajar bahasa Jepang dari huruf dasar.

## Warna
- Coral: #ff5734
- Kuning hangat: #fccc42
- Lavender: #be94f5
- Hitam obsidian: #151313
- Putih hangat: #f7f7f5

## File
- `logo-hajime.svg` / `.png` — logo utama untuk latar terang (navbar website)
- `logo-hajime-dark.svg` / `.png` — logo untuk latar gelap
- `logo-hajime-tagline.svg` / `.png` — logo + tagline "BELAJAR BAHASA JEPANG"
- `ikon-hajime.svg` / `.png` — ikon saja (favicon, avatar kecil, watermark video)
- `favicon.ico`, `favicon-32.png`, `favicon-16.png`, `apple-touch-icon.png` — favicon website
- `profil-hajime.png` / `profil-hajime-dark.png` — foto profil 1024x1024

SVG sudah berupa path vektor (tidak tergantung font terinstal).

## Pakai di website
```html
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<img src="/logo-hajime.svg" alt="Hajime — Belajar Bahasa Jepang" height="40">
```
Di navbar gelap pakai `logo-hajime-dark.svg`. Di layar kecil/mobile cukup pakai `ikon-hajime.svg`.

## Aturan singkat
- Ruang aman di sekeliling logo: minimal setengah lebar satu sel grid.
- Jangan ubah warna sel, jangan tarik logo tidak proporsional, jangan tambah bayangan/outline.
- Ukuran minimum logo penuh di web: lebar 120px; di bawah itu pakai ikon saja.
