"use client";

import { useState } from "react";
import { Volume2, CheckCircle2, Loader2 } from "lucide-react";
import { resolveManifestAudioUrl } from "@/lib/audio-manifest";
import { cn } from "@/lib/utils";

interface AudioPlayButtonProps {
  audioUrl?: string | null;
  fallbackText?: string;
  label?: string;
  playOnce?: boolean;
  alreadyPlayed?: boolean;
  onPlayed?: () => void;
  size?: "sm" | "md";
}

export function AudioPlayButton({
  audioUrl,
  fallbackText,
  label = "Putar Audio",
  playOnce = false,
  alreadyPlayed = false,
  onPlayed,
  size = "md",
}: AudioPlayButtonProps) {
  const [playing, setPlaying] = useState(false);
  const [playedOnce, setPlayedOnce] = useState(alreadyPlayed);

  const disabled = playing || (playOnce && playedOnce);

  const handlePlay = () => {
    if (disabled) return;
    setPlaying(true);

    const finish = () => {
      setPlaying(false);
      if (playOnce) setPlayedOnce(true);
      onPlayed?.();
    };

    const effectiveUrl = audioUrl || resolveManifestAudioUrl(fallbackText);

    if (effectiveUrl) {
      const audio = new Audio(effectiveUrl);
      audio.onended = finish;
      audio.onerror = () => speakFallback(finish);
      audio.play().catch(() => speakFallback(finish));
    } else {
      speakFallback(finish);
    }
  };

  const speakFallback = (finish: () => void) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window && fallbackText) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(fallbackText);
      utter.lang = "ja-JP";
      utter.rate = 0.92;
      const voices = window.speechSynthesis.getVoices();
      const jaVoice = voices.find((v) => v.lang.toLowerCase().startsWith("ja"));
      if (jaVoice) utter.voice = jaVoice;
      utter.onend = finish;
      utter.onerror = finish;
      window.speechSynthesis.speak(utter);
    } else {
      setTimeout(finish, 800);
    }
  };

  return (
    <button
      type="button"
      onClick={handlePlay}
      disabled={disabled}
      className={cn(
        "inline-flex items-center gap-2 rounded-full font-semibold transition-all",
        size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm",
        disabled && playOnce && playedOnce
          ? "bg-[#151313]/10 text-[#151313]/40 cursor-not-allowed"
          : "bg-[#be94f5]/25 text-[#151313] hover:bg-[#be94f5]/45 active:scale-[0.98]"
      )}
    >
      {playing ? (
        <Loader2 className="h-4 w-4 animate-spin text-[#ff5734]" />
      ) : playOnce && playedOnce ? (
        <CheckCircle2 className="h-4 w-4" />
      ) : (
        <Volume2 className="h-4 w-4 text-[#151313]" />
      )}
      <span>
        {playing
          ? "Memutar..."
          : playOnce && playedOnce
            ? "Audio sudah diputar (1x)"
            : label}
      </span>
    </button>
  );
}
