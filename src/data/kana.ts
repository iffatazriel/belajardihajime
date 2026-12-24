export type KanaScript = "hiragana" | "katakana";
export type KanaGroup = "basic" | "dakuten";

export interface KanaChar {
  id: string;
  script: KanaScript;
  group: KanaGroup;
  row: string;
  rowLabel: string;
  char: string;
  romaji: string;
  strokes: number;
  mnemonic: string;
  example: { jp: string; romaji: string; meaning: string };
}

export const KANA_ROWS_BASIC = [
  { id: "a", label: "Baris Vokal (A–O)" },
  { id: "k", label: "Baris K (Ka–Ko)" },
  { id: "s", label: "Baris S (Sa–So)" },
  { id: "t", label: "Baris T (Ta–To)" },
  { id: "n", label: "Baris N (Na–No)" },
  { id: "h", label: "Baris H (Ha–Ho)" },
  { id: "m", label: "Baris M (Ma–Mo)" },
  { id: "y", label: "Baris Y (Ya–Yo)" },
  { id: "r", label: "Baris R (Ra–Ro)" },
  { id: "w", label: "Baris W & N (Wa–N)" },
] as const;

export const KANA_ROWS_DAKUTEN = [
  { id: "g", label: "Baris G (Ga–Go)" },
  { id: "z", label: "Baris Z (Za–Zo)" },
  { id: "d", label: "Baris D (Da–Do)" },
  { id: "b", label: "Baris B (Ba–Bo)" },
  { id: "p", label: "Baris P (Pa–Po)" },
] as const;

export const HIRAGANA_LIST: KanaChar[] = [
  // Vokal
  { id: "h-a", script: "hiragana", group: "basic", row: "a", rowLabel: "Vokal", char: "あ", romaji: "a", strokes: 3, mnemonic: "Seperti huruf 'a' di dalam lingkaran apel.", example: { jp: "あさ", romaji: "asa", meaning: "Pagi" } },
  { id: "h-i", script: "hiragana", group: "basic", row: "a", rowLabel: "Vokal", char: "い", romaji: "i", strokes: 2, mnemonic: "Dua garis sejajar seperti dua ikan kecil ('i').", example: { jp: "いえ", romaji: "ie", meaning: "Rumah" } },
  { id: "h-u", script: "hiragana", group: "basic", row: "a", rowLabel: "Vokal", char: "う", romaji: "u", strokes: 2, mnemonic: "Seperti orang membungkuk karena 'u'lu hatinya sakit.", example: { jp: "うえ", romaji: "ue", meaning: "Atas" } },
  { id: "h-e", script: "hiragana", group: "basic", row: "a", rowLabel: "Vokal", char: "え", romaji: "e", strokes: 2, mnemonic: "Mirip burung eksotis yang sedang berlari ('e').", example: { jp: "えき", romaji: "eki", meaning: "Stasiun" } },
  { id: "h-o", script: "hiragana", group: "basic", row: "a", rowLabel: "Vokal", char: "お", romaji: "o", strokes: 3, mnemonic: "Mirip 'あ' tapi ada titik kecil di kanan atas ('o'rang main golf).", example: { jp: "おかね", romaji: "okane", meaning: "Uang" } },

  // K
  { id: "h-ka", script: "hiragana", group: "basic", row: "k", rowLabel: "Baris K", char: "か", romaji: "ka", strokes: 3, mnemonic: "Seperti pisau memotong kue ('ka'tana).", example: { jp: "かさ", romaji: "kasa", meaning: "Payung" } },
  { id: "h-ki", script: "hiragana", group: "basic", row: "k", rowLabel: "Baris K", char: "き", romaji: "ki", strokes: 4, mnemonic: "Bentuknya mirip kunci ('ki' = key).", example: { jp: "きって", romaji: "kitte", meaning: "Perangko" } },
  { id: "h-ku", script: "hiragana", group: "basic", row: "k", rowLabel: "Baris K", char: "く", romaji: "ku", strokes: 1, mnemonic: "Seperti paruh burung yang terbuka ('ku'kuu).", example: { jp: "くつ", romaji: "kutsu", meaning: "Sepatu" } },
  { id: "h-ke", script: "hiragana", group: "basic", row: "k", rowLabel: "Baris K", char: "け", romaji: "ke", strokes: 3, mnemonic: "Seperti tong kayu ('ke'g) dilihat dari samping.", example: { jp: "けさ", romaji: "kesa", meaning: "Pagi ini" } },
  { id: "h-ko", script: "hiragana", group: "basic", row: "k", rowLabel: "Baris K", char: "こ", romaji: "ko", strokes: 2, mnemonic: "Dua garis melengkung seperti dua ikan 'ko'i.", example: { jp: "こども", romaji: "kodomo", meaning: "Anak" } },

  // S
  { id: "h-sa", script: "hiragana", group: "basic", row: "s", rowLabel: "Baris S", char: "さ", romaji: "sa", strokes: 3, mnemonic: "Mirip 'き' tapi hanya 1 garis datar ('sa'tu garis).", example: { jp: "さかな", romaji: "sakana", meaning: "Ikan" } },
  { id: "h-shi", script: "hiragana", group: "basic", row: "s", rowLabel: "Baris S", char: "し", romaji: "shi", strokes: 1, mnemonic: "Seperti kail pancing atau rambut panjang ('shi').", example: { jp: "しごと", romaji: "shigoto", meaning: "Pekerjaan" } },
  { id: "h-su", script: "hiragana", group: "basic", row: "s", rowLabel: "Baris S", char: "す", romaji: "su", strokes: 2, mnemonic: "Ada lingkaran berputar seperti ayunan ('su'wing).", example: { jp: "すし", romaji: "sushi", meaning: "Sushi" } },
  { id: "h-se", script: "hiragana", group: "basic", row: "s", rowLabel: "Baris S", char: "せ", romaji: "se", strokes: 3, mnemonic: "Seperti mulut berkata 'se'nyum.", example: { jp: "せんせい", romaji: "sensei", meaning: "Guru" } },
  { id: "h-so", script: "hiragana", group: "basic", row: "s", rowLabel: "Baris S", char: "そ", romaji: "so", strokes: 1, mnemonic: "Garis zig-zag seperti jahitan benang ('so'w).", example: { jp: "そら", romaji: "sora", meaning: "Langit" } },

  // T
  { id: "h-ta", script: "hiragana", group: "basic", row: "t", rowLabel: "Baris T", char: "た", romaji: "ta", strokes: 4, mnemonic: "Bentuknya langsung mirip huruf 't' dan 'a' ('ta').", example: { jp: "たべる", romaji: "taberu", meaning: "Makan" } },
  { id: "h-chi", script: "hiragana", group: "basic", row: "t", rowLabel: "Baris T", char: "ち", romaji: "chi", strokes: 2, mnemonic: "Mirip angka 5 yang tersenyum ('chi's / cheese).", example: { jp: "ちず", romaji: "chizu", meaning: "Peta" } },
  { id: "h-tsu", script: "hiragana", group: "basic", row: "t", rowLabel: "Baris T", char: "つ", romaji: "tsu", strokes: 1, mnemonic: "Seperti ombak besar ('tsu'nami).", example: { jp: "つくえ", romaji: "tsukue", meaning: "Meja" } },
  { id: "h-te", script: "hiragana", group: "basic", row: "t", rowLabel: "Baris T", char: "て", romaji: "te", strokes: 1, mnemonic: "Garis atas & lengkung seperti telapak tangan ('te' = tangan).", example: { jp: "てがみ", romaji: "tegami", meaning: "Surat" } },
  { id: "h-to", script: "hiragana", group: "basic", row: "t", rowLabel: "Baris T", char: "と", romaji: "to", strokes: 2, mnemonic: "Seperti jari kaki tertusuk duri ('to'e).", example: { jp: "とけい", romaji: "tokei", meaning: "Jam" } },

  // N
  { id: "h-na", script: "hiragana", group: "basic", row: "n", rowLabel: "Baris N", char: "な", romaji: "na", strokes: 4, mnemonic: "Tanda tambah di kiri + simpul pita di bawah ('na't).", example: { jp: "なまえ", romaji: "namae", meaning: "Nama" } },
  { id: "h-ni", script: "hiragana", group: "basic", row: "n", rowLabel: "Baris N", char: "に", romaji: "ni", strokes: 3, mnemonic: "Garis tegak di kiri + 'こ' di kanan, mirip lutut ('ni' = knee).", example: { jp: "にほん", romaji: "nihon", meaning: "Jepang" } },
  { id: "h-nu", script: "hiragana", group: "basic", row: "n", rowLabel: "Baris N", char: "ぬ", romaji: "nu", strokes: 2, mnemonic: "Melilit seperti sumpit mengangkat mie ('nu'dle).", example: { jp: "いぬ", romaji: "inu", meaning: "Anjing" } },
  { id: "h-ne", script: "hiragana", group: "basic", row: "n", rowLabel: "Baris N", char: "ね", romaji: "ne", strokes: 2, mnemonic: "Ada ekor melingkar di kanan seperti kucing ('ne'ko).", example: { jp: "ねこ", romaji: "neko", meaning: "Kucing" } },
  { id: "h-no", script: "hiragana", group: "basic", row: "n", rowLabel: "Baris N", char: "の", romaji: "no", strokes: 1, mnemonic: "Seperti rambu larangan ('NO') yang diputar.", example: { jp: "のむ", romaji: "nomu", meaning: "Minum" } },

  // H
  { id: "h-ha", script: "hiragana", group: "basic", row: "h", rowLabel: "Baris H", char: "は", romaji: "ha", strokes: 3, mnemonic: "Mirip huruf 'H' dengan simpul kecil di bawah kanan ('ha').", example: { jp: "はな", romaji: "hana", meaning: "Bunga" } },
  { id: "h-hi", script: "hiragana", group: "basic", row: "h", rowLabel: "Baris H", char: "ひ", romaji: "hi", strokes: 1, mnemonic: "Seperti mulut tertawa lebar 'hi-hi-hi'.", example: { jp: "ひと", romaji: "hito", meaning: "Orang" } },
  { id: "h-fu", script: "hiragana", group: "basic", row: "h", rowLabel: "Baris H", char: "ふ", romaji: "fu", strokes: 4, mnemonic: "Bentuk puncak Gunung 'Fu'ji dengan awan di kiri-kanan.", example: { jp: "ふゆ", romaji: "fuyu", meaning: "Musim dingin" } },
  { id: "h-he", script: "hiragana", group: "basic", row: "h", rowLabel: "Baris H", char: "へ", romaji: "he", strokes: 1, mnemonic: "Seperti atap rumah atau bukit ('he'll/hill). Sama dengan Katakana!", example: { jp: "へや", romaji: "heya", meaning: "Kamar" } },
  { id: "h-ho", script: "hiragana", group: "basic", row: "h", rowLabel: "Baris H", char: "ほ", romaji: "ho", strokes: 4, mnemonic: "Mirip 'は' tapi punya dua garis datar di atas ('ho'tel bertingkat).", example: { jp: "ほん", romaji: "hon", meaning: "Buku" } },

  // M
  { id: "h-ma", script: "hiragana", group: "basic", row: "m", rowLabel: "Baris M", char: "ま", romaji: "ma", strokes: 3, mnemonic: "Dua garis datar di tiang kapal ('ma'st) dengan simpul.", example: { jp: "まど", romaji: "mado", meaning: "Jendela" } },
  { id: "h-mi", script: "hiragana", group: "basic", row: "m", rowLabel: "Baris M", char: "み", romaji: "mi", strokes: 2, mnemonic: "Mirip angka 21 — umur 'mi' (saya) 21 tahun.", example: { jp: "みず", romaji: "mizu", meaning: "Air" } },
  { id: "h-mu", script: "hiragana", group: "basic", row: "m", rowLabel: "Baris M", char: "む", romaji: "mu", strokes: 3, mnemonic: "Seperti wajah sapi yang bersuara 'muuu'.", example: { jp: "むし", romaji: "mushi", meaning: "Serangga" } },
  { id: "h-me", script: "hiragana", group: "basic", row: "m", rowLabel: "Baris M", char: "め", romaji: "me", strokes: 2, mnemonic: "Mirip 'ぬ' tanpa simpul ekor — bentuk mata ('me' = mata).", example: { jp: "めがね", romaji: "megane", meaning: "Kacamata" } },
  { id: "h-mo", script: "hiragana", group: "basic", row: "m", rowLabel: "Baris M", char: "も", romaji: "mo", strokes: 3, mnemonic: "Kail pancing dengan dua umpan untuk menangkap lebih banyak ('mo're).", example: { jp: "もの", romaji: "mono", meaning: "Benda" } },

  // Y
  { id: "h-ya", script: "hiragana", group: "basic", row: "y", rowLabel: "Baris Y", char: "や", romaji: "ya", strokes: 3, mnemonic: "Seperti kepala yak dengan dua tanduk ('ya'k).", example: { jp: "やま", romaji: "yama", meaning: "Gunung" } },
  { id: "h-yu", script: "hiragana", group: "basic", row: "y", rowLabel: "Baris Y", char: "ゆ", romaji: "yu", strokes: 2, mnemonic: "Bentuk ikan unik berenang ke kiri ('yu'nik).", example: { jp: "ゆき", romaji: "yuki", meaning: "Salju" } },
  { id: "h-yo", script: "hiragana", group: "basic", row: "y", rowLabel: "Baris Y", char: "よ", romaji: "yo", strokes: 2, mnemonic: "Seperti mainan 'yo'-yo menggantung di tali.", example: { jp: "よる", romaji: "yoru", meaning: "Malam" } },

  // R
  { id: "h-ra", script: "hiragana", group: "basic", row: "r", rowLabel: "Baris R", char: "ら", romaji: "ra", strokes: 2, mnemonic: "Seperti angka 5 berdiri tegak ('ra'bbit / kelinci duduk).", example: { jp: "らいねん", romaji: "rainen", meaning: "Tahun depan" } },
  { id: "h-ri", script: "hiragana", group: "basic", row: "r", rowLabel: "Baris R", char: "り", romaji: "ri", strokes: 2, mnemonic: "Dua garis vertikal seperti sungai mengalir ('ri'ver).", example: { jp: "りんご", romaji: "ringo", meaning: "Apel" } },
  { id: "h-ru", script: "hiragana", group: "basic", row: "r", rowLabel: "Baris R", char: "る", romaji: "ru", strokes: 1, mnemonic: "Mirip angka 3 yang punya simpul batu rubi di bawah ('ru'bi).", example: { jp: "くるま", romaji: "kuruma", meaning: "Mobil" } },
  { id: "h-re", script: "hiragana", group: "basic", row: "r", rowLabel: "Baris R", char: "れ", romaji: "re", strokes: 2, mnemonic: "Mirip 'ね' tapi ujung kanannya menjuntai keluar tanpa simpul ('re'nda).", example: { jp: "れいぞうこ", romaji: "reizouko", meaning: "Kulkas" } },
  { id: "h-ro", script: "hiragana", group: "basic", row: "r", rowLabel: "Baris R", char: "ろ", romaji: "ro", strokes: 1, mnemonic: "Mirip 'る' tapi polos tanpa simpul ('ro'da hilang).", example: { jp: "ろく", romaji: "roku", meaning: "Enam" } },

  // W & N
  { id: "h-wa", script: "hiragana", group: "basic", row: "w", rowLabel: "Baris W & N", char: "わ", romaji: "wa", strokes: 2, mnemonic: "Seperti angsa putih membungkuk ('wa'n / swan).", example: { jp: "わたし", romaji: "watashi", meaning: "Saya" } },
  { id: "h-wo", script: "hiragana", group: "basic", row: "w", rowLabel: "Baris W & N", char: "を", romaji: "wo", strokes: 3, mnemonic: "Khusus dipakai sebagai partikel objek (dibaca 'o').", example: { jp: "みずをのむ", romaji: "mizu o nomu", meaning: "Minum air" } },
  { id: "h-n", script: "hiragana", group: "basic", row: "w", rowLabel: "Baris W & N", char: "ん", romaji: "n", strokes: 1, mnemonic: "Bentuknya persis seperti huruf 'h' / 'n' miring.", example: { jp: "にほん", romaji: "nihon", meaning: "Jepang" } },

  // Dakuten & Handakuten (25)
  { id: "h-ga", script: "hiragana", group: "dakuten", row: "g", rowLabel: "Baris G", char: "が", romaji: "ga", strokes: 5, mnemonic: "か (ka) + tenten (゛) berubah jadi 'ga'.", example: { jp: "がくせい", romaji: "gakusei", meaning: "Pelajar" } },
  { id: "h-gi", script: "hiragana", group: "dakuten", row: "g", rowLabel: "Baris G", char: "ぎ", romaji: "gi", strokes: 6, mnemonic: "き (ki) + tenten (゛) → 'gi'.", example: { jp: "ぎんこう", romaji: "ginkou", meaning: "Bank" } },
  { id: "h-gu", script: "hiragana", group: "dakuten", row: "g", rowLabel: "Baris G", char: "ぐ", romaji: "gu", strokes: 3, mnemonic: "く (ku) + tenten (゛) → 'gu'.", example: { jp: "ぐあい", romaji: "guai", meaning: "Kondisi" } },
  { id: "h-ge", script: "hiragana", group: "dakuten", row: "g", rowLabel: "Baris G", char: "げ", romaji: "ge", strokes: 5, mnemonic: "け (ke) + tenten (゛) → 'ge'.", example: { jp: "げんき", romaji: "genki", meaning: "Sehat / Semangat" } },
  { id: "h-go", script: "hiragana", group: "dakuten", row: "g", rowLabel: "Baris G", char: "ご", romaji: "go", strokes: 4, mnemonic: "こ (ko) + tenten (゛) → 'go'.", example: { jp: "ごはん", romaji: "gohan", meaning: "Nasi" } },

  { id: "h-za", script: "hiragana", group: "dakuten", row: "z", rowLabel: "Baris Z", char: "ざ", romaji: "za", strokes: 5, mnemonic: "さ (sa) + tenten (゛) → 'za'.", example: { jp: "ざっし", romaji: "zasshi", meaning: "Majalah" } },
  { id: "h-ji", script: "hiragana", group: "dakuten", row: "z", rowLabel: "Baris Z", char: "じ", romaji: "ji", strokes: 3, mnemonic: "し (shi) + tenten (゛) → 'ji'.", example: { jp: "じしょ", romaji: "jisho", meaning: "Kamus" } },
  { id: "h-zu", script: "hiragana", group: "dakuten", row: "z", rowLabel: "Baris Z", char: "ず", romaji: "zu", strokes: 4, mnemonic: "す (su) + tenten (゛) → 'zu'.", example: { jp: "ちず", romaji: "chizu", meaning: "Peta" } },
  { id: "h-ze", script: "hiragana", group: "dakuten", row: "z", rowLabel: "Baris Z", char: "ぜ", romaji: "ze", strokes: 5, mnemonic: "せ (se) + tenten (゛) → 'ze'.", example: { jp: "かぜ", romaji: "kaze", meaning: "Angin / Flu" } },
  { id: "h-zo", script: "hiragana", group: "dakuten", row: "z", rowLabel: "Baris Z", char: "ぞ", romaji: "zo", strokes: 3, mnemonic: "そ (so) + tenten (゛) → 'zo'.", example: { jp: "かぞく", romaji: "kazoku", meaning: "Keluarga" } },

  { id: "h-da", script: "hiragana", group: "dakuten", row: "d", rowLabel: "Baris D", char: "だ", romaji: "da", strokes: 6, mnemonic: "た (ta) + tenten (゛) → 'da'.", example: { jp: "だいがく", romaji: "daigaku", meaning: "Universitas" } },
  { id: "h-di", script: "hiragana", group: "dakuten", row: "d", rowLabel: "Baris D", char: "ぢ", romaji: "ji", strokes: 4, mnemonic: "ち (chi) + tenten (゛), jarang dipakai (dibaca 'ji').", example: { jp: "はなぢ", romaji: "hanaji", meaning: "Mimisan" } },
  { id: "h-du", script: "hiragana", group: "dakuten", row: "d", rowLabel: "Baris D", char: "づ", romaji: "zu", strokes: 3, mnemonic: "つ (tsu) + tenten (゛), dibaca 'zu'.", example: { jp: "つづく", romaji: "tsuzuku", meaning: "Berlanjut" } },
  { id: "h-de", script: "hiragana", group: "dakuten", row: "d", rowLabel: "Baris D", char: "で", romaji: "de", strokes: 3, mnemonic: "て (te) + tenten (゛) → 'de'.", example: { jp: "でんわ", romaji: "denwa", meaning: "Telepon" } },
  { id: "h-do", script: "hiragana", group: "dakuten", row: "d", rowLabel: "Baris D", char: "ど", romaji: "do", strokes: 4, mnemonic: "と (to) + tenten (゛) → 'do'.", example: { jp: "どこ", romaji: "doko", meaning: "Di mana" } },

  { id: "h-ba", script: "hiragana", group: "dakuten", row: "b", rowLabel: "Baris B", char: "ば", romaji: "ba", strokes: 5, mnemonic: "は (ha) + tenten (゛) → 'ba'.", example: { jp: "かばん", romaji: "kaban", meaning: "Tas" } },
  { id: "h-bi", script: "hiragana", group: "dakuten", row: "b", rowLabel: "Baris B", char: "び", romaji: "bi", strokes: 3, mnemonic: "ひ (hi) + tenten (゛) → 'bi'.", example: { jp: "びょういん", romaji: "byouin", meaning: "Rumah sakit" } },
  { id: "h-bu", script: "hiragana", group: "dakuten", row: "b", rowLabel: "Baris B", char: "ぶ", romaji: "bu", strokes: 6, mnemonic: "ふ (fu) + tenten (゛) → 'bu'.", example: { jp: "ぶたにく", romaji: "butaniku", meaning: "Daging babi" } },
  { id: "h-be", script: "hiragana", group: "dakuten", row: "b", rowLabel: "Baris B", char: "べ", romaji: "be", strokes: 3, mnemonic: "へ (he) + tenten (゛) → 'be'.", example: { jp: "べんきょう", romaji: "benkyou", meaning: "Belajar" } },
  { id: "h-bo", script: "hiragana", group: "dakuten", row: "b", rowLabel: "Baris B", char: "ぼ", romaji: "bo", strokes: 6, mnemonic: "ほ (ho) + tenten (゛) → 'bo'.", example: { jp: "ぼうし", romaji: "boushi", meaning: "Topi" } },

  { id: "h-pa", script: "hiragana", group: "dakuten", row: "p", rowLabel: "Baris P", char: "ぱ", romaji: "pa", strokes: 4, mnemonic: "は (ha) + maru lingkaran (゜) → 'pa'.", example: { jp: "しんぱい", romaji: "shinpai", meaning: "Khawatir" } },
  { id: "h-pi", script: "hiragana", group: "dakuten", row: "p", rowLabel: "Baris P", char: "ぴ", romaji: "pi", strokes: 2, mnemonic: "ひ (hi) + maru (゜) → 'pi'.", example: { jp: "えんぴつ", romaji: "enpitsu", meaning: "Pensil" } },
  { id: "h-pu", script: "hiragana", group: "dakuten", row: "p", rowLabel: "Baris P", char: "ぷ", romaji: "pu", strokes: 5, mnemonic: "ふ (fu) + maru (゜) → 'pu'.", example: { jp: "きっぷ", romaji: "kippu", meaning: "Tiket" } },
  { id: "h-pe", script: "hiragana", group: "dakuten", row: "p", rowLabel: "Baris P", char: "ぺ", romaji: "pe", strokes: 2, mnemonic: "へ (he) + maru (゜) → 'pe'.", example: { jp: "ぺこぺこ", romaji: "pekopeko", meaning: "Sangat lapar" } },
  { id: "h-po", script: "hiragana", group: "dakuten", row: "p", rowLabel: "Baris P", char: "ぽ", romaji: "po", strokes: 5, mnemonic: "ほ (ho) + maru (゜) → 'po'.", example: { jp: "さんぽ", romaji: "sanpo", meaning: "Jalan-jalan" } },
];

export const KATAKANA_LIST: KanaChar[] = [
  // Vokal
  { id: "k-a", script: "katakana", group: "basic", row: "a", rowLabel: "Vokal", char: "ア", romaji: "a", strokes: 2, mnemonic: "Seperti kapak ('a'xe) yang tajam.", example: { jp: "アジア", romaji: "Ajia", meaning: "Asia" } },
  { id: "k-i", script: "katakana", group: "basic", row: "a", rowLabel: "Vokal", char: "イ", romaji: "i", strokes: 2, mnemonic: "Seperti penyangga lukisan ('i'sel / easel).", example: { jp: "インドネシア", romaji: "Indoneshia", meaning: "Indonesia" } },
  { id: "k-u", script: "katakana", group: "basic", row: "a", rowLabel: "Vokal", char: "ウ", romaji: "u", strokes: 3, mnemonic: "Versi tegas & bersudut dari Hiragana う.", example: { jp: "ウール", romaji: "uuru", meaning: "Wol" } },
  { id: "k-e", script: "katakana", group: "basic", row: "a", rowLabel: "Vokal", char: "エ", romaji: "e", strokes: 3, mnemonic: "Seperti balok besi huruf 'I' untuk 'e'levator.", example: { jp: "エアコン", romaji: "eakon", meaning: "AC" } },
  { id: "k-o", script: "katakana", group: "basic", row: "a", rowLabel: "Vokal", char: "オ", romaji: "o", strokes: 3, mnemonic: "Seperti penyanyi opera mengangkat tangan ('o'pera).", example: { jp: "オレンジ", romaji: "orenji", meaning: "Jeruk" } },

  // K
  { id: "k-ka", script: "katakana", group: "basic", row: "k", rowLabel: "Baris K", char: "カ", romaji: "ka", strokes: 2, mnemonic: "Sama dengan Hiragana か tapi tegas tanpa titik.", example: { jp: "カメラ", romaji: "kamera", meaning: "Kamera" } },
  { id: "k-ki", script: "katakana", group: "basic", row: "k", rowLabel: "Baris K", char: "キ", romaji: "ki", strokes: 3, mnemonic: "Bagian atas dari Hiragana き — bentuk anak kunci.", example: { jp: "キロ", romaji: "kiro", meaning: "Kilo" } },
  { id: "k-ku", script: "katakana", group: "basic", row: "k", rowLabel: "Baris K", char: "ク", romaji: "ku", strokes: 2, mnemonic: "Seperti topi koki ('ku'k / cook).", example: { jp: "クラス", romaji: "kurasu", meaning: "Kelas" } },
  { id: "k-ke", script: "katakana", group: "basic", row: "k", rowLabel: "Baris K", char: "ケ", romaji: "ke", strokes: 3, mnemonic: "Mirip huruf 'K' yang miring ('ke').", example: { jp: "ケーキ", romaji: "keeki", meaning: "Kue" } },
  { id: "k-ko", script: "katakana", group: "basic", row: "k", rowLabel: "Baris K", char: "コ", romaji: "ko", strokes: 2, mnemonic: "Dua sudut kotak ('ko'tak) membuka ke kiri.", example: { jp: "コーヒー", romaji: "koohii", meaning: "Kopi" } },

  // S
  { id: "k-sa", script: "katakana", group: "basic", row: "s", rowLabel: "Baris S", char: "サ", romaji: "sa", strokes: 3, mnemonic: "Seperti pagar dengan 2 tiang ('sa'rdine / pagar).", example: { jp: "サラダ", romaji: "sarada", meaning: "Salad" } },
  { id: "k-shi", script: "katakana", group: "basic", row: "s", rowLabel: "Baris S", char: "シ", romaji: "shi", strokes: 3, mnemonic: "Wajah tersenyum melihat ke atas kanan (goresan dari bawah ke atas!).", example: { jp: "シャツ", romaji: "shatsu", meaning: "Kemeja" } },
  { id: "k-su", script: "katakana", group: "basic", row: "s", rowLabel: "Baris S", char: "ス", romaji: "su", strokes: 2, mnemonic: "Seperti orang berlari kencang ('su'per cepat).", example: { jp: "スーパー", romaji: "suupaa", meaning: "Supermarket" } },
  { id: "k-se", script: "katakana", group: "basic", row: "s", rowLabel: "Baris S", char: "セ", romaji: "se", strokes: 2, mnemonic: "Versi simpel dan tajam dari Hiragana せ.", example: { jp: "セーター", romaji: "seetaa", meaning: "Sweter" } },
  { id: "k-so", script: "katakana", group: "basic", row: "s", rowLabel: "Baris S", char: "ソ", romaji: "so", strokes: 2, mnemonic: "1 titik + 1 garis turun dari atas (kebalikan dari ン).", example: { jp: "ソファ", romaji: "sofa", meaning: "Sofa" } },

  // T
  { id: "k-ta", script: "katakana", group: "basic", row: "t", rowLabel: "Baris T", char: "タ", romaji: "ta", strokes: 3, mnemonic: "Seperti ク diberi garis pendek di tengah ('ta'b).", example: { jp: "タクシー", romaji: "takushii", meaning: "Taksi" } },
  { id: "k-chi", script: "katakana", group: "basic", row: "t", rowLabel: "Baris T", char: "チ", romaji: "chi", strokes: 3, mnemonic: "Seperti pemandu sorak merentangkan tangan ('chi'erleader).", example: { jp: "チーズ", romaji: "chiizu", meaning: "Keju" } },
  { id: "k-tsu", script: "katakana", group: "basic", row: "t", rowLabel: "Baris T", char: "ツ", romaji: "tsu", strokes: 3, mnemonic: "Dua titik di atas + garis turun dari atas (bedakan dengan シ!).", example: { jp: "ツアー", romaji: "tsuaa", meaning: "Tur" } },
  { id: "k-te", script: "katakana", group: "basic", row: "t", rowLabel: "Baris T", char: "テ", romaji: "te", strokes: 3, mnemonic: "Seperti tiang 'te'lepon dengan dua kabel atas.", example: { jp: "テスト", romaji: "tesuto", meaning: "Tes / Ujian" } },
  { id: "k-to", script: "katakana", group: "basic", row: "t", rowLabel: "Baris T", char: "ト", romaji: "to", strokes: 2, mnemonic: "Seperti tiang 'to'tem dengan cabang di kanan.", example: { jp: "トイレ", romaji: "toire", meaning: "Toilet" } },

  // N
  { id: "k-na", script: "katakana", group: "basic", row: "n", rowLabel: "Baris N", char: "ナ", romaji: "na", strokes: 2, mnemonic: "Garis salib melengkung ke kiri ('na'rwhal).", example: { jp: "ナイフ", romaji: "naifu", meaning: "Pisau" } },
  { id: "k-ni", script: "katakana", group: "basic", row: "n", rowLabel: "Baris N", char: "ニ", romaji: "ni", strokes: 2, mnemonic: "Dua garis horizontal = angka 2 dalam kanji ('ni').", example: { jp: "ニュース", romaji: "nyuusu", meaning: "Berita" } },
  { id: "k-nu", script: "katakana", group: "basic", row: "n", rowLabel: "Baris N", char: "ヌ", romaji: "nu", strokes: 2, mnemonic: "Seperti sumpit menyilang memegang mie ('nu'dle).", example: { jp: "ヌードル", romaji: "nuudoru", meaning: "Mie" } },
  { id: "k-ne", script: "katakana", group: "basic", row: "n", rowLabel: "Baris N", char: "ネ", romaji: "ne", strokes: 4, mnemonic: "Seperti sarang burung di atas pohon ('ne'st).", example: { jp: "ネクタイ", romaji: "nekutai", meaning: "Dasi" } },
  { id: "k-no", script: "katakana", group: "basic", row: "n", rowLabel: "Baris N", char: "ノ", romaji: "no", strokes: 1, mnemonic: "Satu garis miring seperti tanda garis miring 'NO'.", example: { jp: "ノート", romaji: "nooto", meaning: "Buku catatan" } },

  // H
  { id: "k-ha", script: "katakana", group: "basic", row: "h", rowLabel: "Baris H", char: "ハ", romaji: "ha", strokes: 2, mnemonic: "Dua garis terbuka ke bawah seperti atap ('ha'use).", example: { jp: "ハンバーガー", romaji: "hanbaagaa", meaning: "Hamburger" } },
  { id: "k-hi", script: "katakana", group: "basic", row: "h", rowLabel: "Baris H", char: "ヒ", romaji: "hi", strokes: 2, mnemonic: "Seperti hak sepatu tinggi ('hi'l / heel).", example: { jp: "ヒント", romaji: "hinto", meaning: "Petunjuk" } },
  { id: "k-fu", script: "katakana", group: "basic", row: "h", rowLabel: "Baris H", char: "フ", romaji: "fu", strokes: 1, mnemonic: "Sudut siku-siku seperti layar perahu ('fu'ne).", example: { jp: "フォーク", romaji: "fooku", meaning: "Garpu" } },
  { id: "k-he", script: "katakana", group: "basic", row: "h", rowLabel: "Baris H", char: "ヘ", romaji: "he", strokes: 1, mnemonic: "Persis sama dengan Hiragana へ!", example: { jp: "ヘルメット", romaji: "herumetto", meaning: "Helm proyek" } },
  { id: "k-ho", script: "katakana", group: "basic", row: "h", rowLabel: "Baris H", char: "ホ", romaji: "ho", strokes: 4, mnemonic: "Seperti salib dengan dua titik di bawah ('ho'ly).", example: { jp: "ホテル", romaji: "hoteru", meaning: "Hotel" } },

  // M
  { id: "k-ma", script: "katakana", group: "basic", row: "m", rowLabel: "Baris M", char: "マ", romaji: "ma", strokes: 2, mnemonic: "Seperti sudut masker atau rahang ('ma'sk).", example: { jp: "マスク", romaji: "masuku", meaning: "Masker" } },
  { id: "k-mi", script: "katakana", group: "basic", row: "m", rowLabel: "Baris M", char: "ミ", romaji: "mi", strokes: 3, mnemonic: "Tiga garis miring sejajar ('mi'ssile meluncur).", example: { jp: "ミルク", romaji: "miruku", meaning: "Susu" } },
  { id: "k-mu", script: "katakana", group: "basic", row: "m", rowLabel: "Baris M", char: "ム", romaji: "mu", strokes: 2, mnemonic: "Seperti segitiga hidung sapi ('muuu').", example: { jp: "チーム", romaji: "chiimu", meaning: "Tim" } },
  { id: "k-me", script: "katakana", group: "basic", row: "m", rowLabel: "Baris M", char: "メ", romaji: "me", strokes: 2, mnemonic: "Tanda silang miring ('me'nyilang).", example: { jp: "メモ", romaji: "memo", meaning: "Catatan / Memo" } },
  { id: "k-mo", script: "katakana", group: "basic", row: "m", rowLabel: "Baris M", char: "モ", romaji: "mo", strokes: 3, mnemonic: "Versi lurus bersudut dari Hiragana も.", example: { jp: "モニター", romaji: "monitaa", meaning: "Monitor" } },

  // Y
  { id: "k-ya", script: "katakana", group: "basic", row: "y", rowLabel: "Baris Y", char: "ヤ", romaji: "ya", strokes: 2, mnemonic: "Versi tajam dari Hiragana や tanpa titik.", example: { jp: "ヤクルト", romaji: "yakuruto", meaning: "Yakult" } },
  { id: "k-yu", script: "katakana", group: "basic", row: "y", rowLabel: "Baris Y", char: "ユ", romaji: "yu", strokes: 2, mnemonic: "Seperti angka 1 di atas garis datar ('yu'nit).", example: { jp: "ユニフォーム", romaji: "yunifoomu", meaning: "Seragam" } },
  { id: "k-yo", script: "katakana", group: "basic", row: "y", rowLabel: "Baris Y", char: "ヨ", romaji: "yo", strokes: 3, mnemonic: "Seperti huruf 'E' terbalik — 'yo'gurt.", example: { jp: "ヨーグルト", romaji: "yooguruto", meaning: "Yogurt" } },

  // R
  { id: "k-ra", script: "katakana", group: "basic", row: "r", rowLabel: "Baris R", char: "ラ", romaji: "ra", strokes: 2, mnemonic: "Seperti フ dengan topi garis di atas ('ra'ket).", example: { jp: "ラーメン", romaji: "raamen", meaning: "Ramen" } },
  { id: "k-ri", script: "katakana", group: "basic", row: "r", rowLabel: "Baris R", char: "リ", romaji: "ri", strokes: 2, mnemonic: "Sangat mirip Hiragana り, dua garis vertikal.", example: { jp: "リスト", romaji: "risuto", meaning: "Daftar" } },
  { id: "k-ru", script: "katakana", group: "basic", row: "r", rowLabel: "Baris R", char: "ル", romaji: "ru", strokes: 2, mnemonic: "Dua kaki akar pohon ('ru't / root).", example: { jp: "ルール", romaji: "ruuru", meaning: "Aturan" } },
  { id: "k-re", script: "katakana", group: "basic", row: "r", rowLabel: "Baris R", char: "レ", romaji: "re", strokes: 1, mnemonic: "Satu garis tajam naik ke kanan seperti tanda centang ('re'ady).", example: { jp: "レストラン", romaji: "resutoran", meaning: "Restoran" } },
  { id: "k-ro", script: "katakana", group: "basic", row: "r", rowLabel: "Baris R", char: "ロ", romaji: "ro", strokes: 3, mnemonic: "Bentuk kotak segi empat tertutup ('ro'bot).", example: { jp: "ロボット", romaji: "robotto", meaning: "Robot" } },

  // W & N
  { id: "k-wa", script: "katakana", group: "basic", row: "w", rowLabel: "Baris W & N", char: "ワ", romaji: "wa", strokes: 2, mnemonic: "Mirip ウ tapi tanpa garis kecil di puncak ('wa'dah).", example: { jp: "ワイン", romaji: "wain", meaning: "Anggur / Wine" } },
  { id: "k-wo", script: "katakana", group: "basic", row: "w", rowLabel: "Baris W & N", char: "ヲ", romaji: "wo", strokes: 3, mnemonic: "Jarang dipakai; bentuk フ diberi garis tengah.", example: { jp: "ヲタ", romaji: "ota", meaning: "Penggemar berat" } },
  { id: "k-n", script: "katakana", group: "basic", row: "w", rowLabel: "Baris W & N", char: "ン", romaji: "n", strokes: 2, mnemonic: "1 titik + garis naik dari bawah ke kanan atas (bedakan dengan ソ!).", example: { jp: "パン", romaji: "pan", meaning: "Roti" } },

  // Dakuten & Handakuten Katakana (25)
  { id: "k-ga", script: "katakana", group: "dakuten", row: "g", rowLabel: "Baris G", char: "ガ", romaji: "ga", strokes: 4, mnemonic: "カ (ka) + tenten (゛) → 'ga'.", example: { jp: "ガス", romaji: "gasu", meaning: "Gas" } },
  { id: "k-gi", script: "katakana", group: "dakuten", row: "g", rowLabel: "Baris G", char: "ギ", romaji: "gi", strokes: 5, mnemonic: "キ (ki) + tenten (゛) → 'gi'.", example: { jp: "ギター", romaji: "gitaa", meaning: "Gitar" } },
  { id: "k-gu", script: "katakana", group: "dakuten", row: "g", rowLabel: "Baris G", char: "グ", romaji: "gu", strokes: 4, mnemonic: "ク (ku) + tenten (゛) → 'gu'.", example: { jp: "グループ", romaji: "guruupu", meaning: "Grup" } },
  { id: "k-ge", script: "katakana", group: "dakuten", row: "g", rowLabel: "Baris G", char: "ゲ", romaji: "ge", strokes: 5, mnemonic: "ケ (ke) + tenten (゛) → 'ge'.", example: { jp: "ゲーム", romaji: "geemu", meaning: "Game" } },
  { id: "k-go", script: "katakana", group: "dakuten", row: "g", rowLabel: "Baris G", char: "ゴ", romaji: "go", strokes: 4, mnemonic: "コ (ko) + tenten (゛) → 'go'.", example: { jp: "ゴミ", romaji: "gomi", meaning: "Sampah" } },

  { id: "k-za", script: "katakana", group: "dakuten", row: "z", rowLabel: "Baris Z", char: "ザ", romaji: "za", strokes: 5, mnemonic: "サ (sa) + tenten (゛) → 'za'.", example: { jp: "ピザ", romaji: "piza", meaning: "Pizza" } },
  { id: "k-ji", script: "katakana", group: "dakuten", row: "z", rowLabel: "Baris Z", char: "ジ", romaji: "ji", strokes: 5, mnemonic: "シ (shi) + tenten (゛) → 'ji'.", example: { jp: "ジュース", romaji: "juusu", meaning: "Jus" } },
  { id: "k-zu", script: "katakana", group: "dakuten", row: "z", rowLabel: "Baris Z", char: "ズ", romaji: "zu", strokes: 4, mnemonic: "ス (su) + tenten (゛) → 'zu'.", example: { jp: "ズボン", romaji: "zubon", meaning: "Celana panjang" } },
  { id: "k-ze", script: "katakana", group: "dakuten", row: "z", rowLabel: "Baris Z", char: "ゼ", romaji: "ze", strokes: 4, mnemonic: "セ (se) + tenten (゛) → 'ze'.", example: { jp: "ゼロ", romaji: "zero", meaning: "Nol" } },
  { id: "k-zo", script: "katakana", group: "dakuten", row: "z", rowLabel: "Baris Z", char: "ゾ", romaji: "zo", strokes: 4, mnemonic: "ソ (so) + tenten (゛) → 'zo'.", example: { jp: "ゾーン", romaji: "zoon", meaning: "Zona" } },

  { id: "k-da", script: "katakana", group: "dakuten", row: "d", rowLabel: "Baris D", char: "ダ", romaji: "da", strokes: 5, mnemonic: "タ (ta) + tenten (゛) → 'da'.", example: { jp: "ダンス", romaji: "dansu", meaning: "Tari" } },
  { id: "k-di", script: "katakana", group: "dakuten", row: "d", rowLabel: "Baris D", char: "ヂ", romaji: "ji", strokes: 5, mnemonic: "チ (chi) + tenten (゛), dibaca 'ji'.", example: { jp: "ヂ", romaji: "ji", meaning: "Jarang dipakai" } },
  { id: "k-du", script: "katakana", group: "dakuten", row: "d", rowLabel: "Baris D", char: "ヅ", romaji: "zu", strokes: 5, mnemonic: "ツ (tsu) + tenten (゛), dibaca 'zu'.", example: { jp: "ヅ", romaji: "zu", meaning: "Jarang dipakai" } },
  { id: "k-de", script: "katakana", group: "dakuten", row: "d", rowLabel: "Baris D", char: "デ", romaji: "de", strokes: 5, mnemonic: "テ (te) + tenten (゛) → 'de'.", example: { jp: "データ", romaji: "deeta", meaning: "Data" } },
  { id: "k-do", script: "katakana", group: "dakuten", row: "d", rowLabel: "Baris D", char: "ド", romaji: "do", strokes: 4, mnemonic: "ト (to) + tenten (゛) → 'do'.", example: { jp: "ドア", romaji: "doa", meaning: "Pintu" } },

  { id: "k-ba", script: "katakana", group: "dakuten", row: "b", rowLabel: "Baris B", char: "バ", romaji: "ba", strokes: 4, mnemonic: "ハ (ha) + tenten (゛) → 'ba'.", example: { jp: "バス", romaji: "basu", meaning: "Bus" } },
  { id: "k-bi", script: "katakana", group: "dakuten", row: "b", rowLabel: "Baris B", char: "ビ", romaji: "bi", strokes: 4, mnemonic: "ヒ (hi) + tenten (゛) → 'bi'.", example: { jp: "ビル", romaji: "biru", meaning: "Gedung" } },
  { id: "k-bu", script: "katakana", group: "dakuten", row: "b", rowLabel: "Baris B", char: "ブ", romaji: "bu", strokes: 3, mnemonic: "フ (fu) + tenten (゛) → 'bu'.", example: { jp: "ブーツ", romaji: "buutsu", meaning: "Sepatu bot" } },
  { id: "k-be", script: "katakana", group: "dakuten", row: "b", rowLabel: "Baris B", char: "ベ", romaji: "be", strokes: 3, mnemonic: "ヘ (he) + tenten (゛) → 'be'.", example: { jp: "ベッド", romaji: "beddo", meaning: "Tempat tidur" } },
  { id: "k-bo", script: "katakana", group: "dakuten", row: "b", rowLabel: "Baris B", char: "ボ", romaji: "bo", strokes: 6, mnemonic: "ホ (ho) + tenten (゛) → 'bo'.", example: { jp: "ボール", romaji: "booru", meaning: "Bola" } },

  { id: "k-pa", script: "katakana", group: "dakuten", row: "p", rowLabel: "Baris P", char: "パ", romaji: "pa", strokes: 3, mnemonic: "ハ (ha) + maru (゜) → 'pa'.", example: { jp: "パソコン", romaji: "pasokon", meaning: "Komputer / Laptop" } },
  { id: "k-pi", script: "katakana", group: "dakuten", row: "p", rowLabel: "Baris P", char: "ピ", romaji: "pi", strokes: 3, mnemonic: "ヒ (hi) + maru (゜) → 'pi'.", example: { jp: "ピンク", romaji: "pinku", meaning: "Merah muda" } },
  { id: "k-pu", script: "katakana", group: "dakuten", row: "p", rowLabel: "Baris P", char: "プ", romaji: "pu", strokes: 2, mnemonic: "フ (fu) + maru (゜) → 'pu'.", example: { jp: "プレゼント", romaji: "purezento", meaning: "Hadiah" } },
  { id: "k-pe", script: "katakana", group: "dakuten", row: "p", rowLabel: "Baris P", char: "ペ", romaji: "pe", strokes: 2, mnemonic: "ヘ (he) + maru (゜) → 'pe'.", example: { jp: "ペン", romaji: "pen", meaning: "Pena" } },
  { id: "k-po", script: "katakana", group: "dakuten", row: "p", rowLabel: "Baris P", char: "ポ", romaji: "po", strokes: 5, mnemonic: "ホ (ho) + maru (゜) → 'po'.", example: { jp: "ポケット", romaji: "poketto", meaning: "Saku" } },
];

export const ALL_KANA: KanaChar[] = [...HIRAGANA_LIST, ...KATAKANA_LIST];
