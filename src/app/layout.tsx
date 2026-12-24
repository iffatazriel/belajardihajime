import type { Metadata } from "next";
import { Suspense } from "react";
import { NavigationProgress } from "@/components/ui/NavigationProgress";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hajime — Belajar Bahasa Jepang Terstruktur dari Nol",
  description:
    "Belajar bahasa Jepang terstruktur dari nol sampai lulus JLPT N5 & N4 di Hajime (belajardihajime) dengan jadwal fleksibel, review berulang, dan try out format JLPT.",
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
