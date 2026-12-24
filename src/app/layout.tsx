import type { Metadata } from "next";
import { Suspense } from "react";
import { NavigationProgress } from "@/components/ui/NavigationProgress";
import "./globals.css";

const appUrl =
  process.env.NEXT_PUBLIC_APP_URL?.trim() || "https://belajardihajime.com";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Hajime — Belajar Bahasa Jepang Terstruktur dari Nol",
    template: "%s | Hajime",
  },
  description:
    "Belajar bahasa Jepang terstruktur dari nol sampai lulus JLPT N5 & N4 gratis di Hajime (@belajardihajime) dengan Studio Kana, review berulang, dan try out format JLPT.",
  openGraph: {
    title: "Hajime — Belajar Bahasa Jepang Terstruktur dari Nol",
    description:
      "Belajar Hiragana, Katakana, kosakata beraudio, pola kalimat, review berulang 1–30 hari, dan simulasi Try Out JLPT N5 — 100% gratis.",
    siteName: "Hajime",
    locale: "id_ID",
    type: "website",
    images: [
      {
        url: "/icon/profil-hajime.png",
        width: 1024,
        height: 1024,
        alt: "Hajime — Belajar Bahasa Jepang dari Nol",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Hajime — Belajar Bahasa Jepang Terstruktur dari Nol",
    description:
      "Platform belajar bahasa Jepang gratis dari nol sampai JLPT N5 (@belajardihajime).",
    images: ["/icon/profil-hajime.png"],
  },
  icons: {
    icon: [
      { url: "/icon/favicon.ico", sizes: "any" },
      { url: "/icon/favicon-32.png", type: "image/png", sizes: "32x32" },
      { url: "/icon/favicon-16.png", type: "image/png", sizes: "16x16" },
    ],
    apple: "/icon/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Kodchasan:wght@400;500;600;700&family=Noto+Sans+JP:wght@400;500;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#f7f7f5] text-[#151313] antialiased selection:bg-[#be94f5]/35 selection:text-[#151313]">
        <Suspense fallback={null}>
          <NavigationProgress />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
