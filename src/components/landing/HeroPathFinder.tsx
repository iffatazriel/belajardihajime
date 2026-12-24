"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Sparkles, BookOpen, Headphones, Award, Layers } from "lucide-react";
import { cn } from "@/lib/utils";

const PATHS = [
  {
    id: "zero",
    label: "Mulai dari Nol (Kana)",
    placeholder: "Saya mau belajar Hiragana & Katakana dari nol...",
    icon: Layers,
    href: "/register",
  },
  {
    id: "n5",
    label: "Jalur JLPT N5",
    placeholder: "Saya ingin lulus JLPT N5 dalam 4–6 bulan...",
    icon: BookOpen,
    href: "/register",
  },
  {
    id: "tryout",
    label: "Try Out JLPT",
    placeholder: "Saya mau uji kesiapan lewat simulasi skor 180...",
    icon: Award,
    href: "/login",
  },
  {
    id: "choukai",
    label: "Latihan Choukai",
    placeholder: "Saya ingin melatih pendengaran audio Jepang...",
    icon: Headphones,
    href: "/login",
  },
];

export function HeroPathFinder() {
  const router = useRouter();
  const [selected, setSelected] = useState(PATHS[1]);
  const [query, setQuery] = useState("");

  const handleGo = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(selected.href);
  };

  return (
    <form
      onSubmit={handleGo}
      className="mx-auto mt-8 max-w-xl rounded-3xl border border-[#151313]/10 bg-white p-2.5 shadow-[0_18px_50px_-20px_rgba(21,19,19,0.16)]"
    >
      <div className="flex items-center gap-3 px-3 py-2.5">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#fccc42]/30 text-[#151313]">
          <Sparkles className="h-3.5 w-3.5" />
        </span>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={selected.placeholder}
          className="w-full bg-transparent text-sm font-medium text-[#151313] placeholder:text-[#151313]/40 outline-none"
        />
      </div>

      <div className="mt-1 flex flex-wrap items-center justify-between gap-2 border-t border-[#151313]/8 px-2 pt-2.5 pb-1">
        <div className="flex flex-wrap items-center gap-1.5">
          {PATHS.map((p) => {
            const active = selected.id === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelected(p)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all",
                  active
                    ? "bg-[#151313] text-white"
                    : "bg-[#f7f7f5] text-[#151313]/70 hover:bg-[#be94f5]/25 hover:text-[#151313]"
                )}
              >
                <p.icon className="h-3 w-3" />
                {p.label}
              </button>
            );
          })}
        </div>

        <button
          type="submit"
          aria-label="Mulai jalur belajar"
          className="ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#ff5734] text-white transition-transform hover:scale-105 hover:bg-[#e54726] active:scale-95"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
