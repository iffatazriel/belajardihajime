"use client";

import type { Question } from "@/types";
import { AudioPlayButton } from "./AudioPlayButton";
import { cn } from "@/lib/utils";
import { RotateCcw } from "lucide-react";

interface QuestionRendererProps {
  question: Question;
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
  playOnceAudio?: boolean;
  audioAlreadyPlayed?: boolean;
  onAudioPlayed?: () => void;
  showFeedback?: {
    isCorrect: boolean;
    correctAnswer: string;
    explanation: string;
  };
}

export function QuestionRenderer({
  question,
  value,
  onChange,
  disabled = false,
  playOnceAudio = false,
  audioAlreadyPlayed = false,
  onAudioPlayed,
  showFeedback,
}: QuestionRendererProps) {
  const { type, payloadJson } = question;
  const selectedTokens =
    type === "reorder" && value ? value.split(" ").filter(Boolean) : [];

  const handleToggleToken = (token: string) => {
    if (disabled) return;
    if (selectedTokens.includes(token)) {
      onChange(selectedTokens.filter((t) => t !== token).join(" "));
    } else {
      onChange([...selectedTokens, token].join(" "));
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#151313] px-2.5 py-0.5 text-[11px] font-semibold text-white">
            {type === "mcq"
              ? "Pilihan Ganda"
              : type === "reorder"
                ? "Susun Kalimat"
                : type === "fill_blank"
                  ? "Isian Singkat"
                  : "Choukai"}
          </span>
          <span className="rounded-full bg-[#be94f5]/25 px-2.5 py-0.5 text-[11px] font-bold text-[#151313]">
            {question.skill.toUpperCase()}
          </span>
        </div>
        <p className="text-base font-semibold leading-relaxed text-[#151313]">
          {payloadJson.prompt}
        </p>
      </div>

      {type === "choukai" && (
        <div className="rounded-2xl bg-[#f7f7f5] p-4">
          <AudioPlayButton
            audioUrl={question.audioUrl}
            fallbackText={payloadJson.audioText}
            label={
              playOnceAudio
                ? "Putar Audio Choukai (Maks. 1x)"
                : "Putar Audio Choukai"
            }
            playOnce={playOnceAudio}
            alreadyPlayed={audioAlreadyPlayed}
            onPlayed={onAudioPlayed}
          />
          {playOnceAudio && (
            <p className="mt-2 text-xs text-[#151313]/60">
              Format JLPT: audio hanya bisa diputar satu kali per soal.
            </p>
          )}
        </div>
      )}

      {(type === "mcq" || type === "choukai") && payloadJson.options && (
        <div className="grid gap-2.5">
          {payloadJson.options.map((opt, idx) => {
            const selected = value === opt;
            const isCorrectOpt =
              showFeedback && opt === showFeedback.correctAnswer;
            return (
              <button
                key={idx}
                type="button"
                disabled={disabled}
                onClick={() => onChange(opt)}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-sm font-semibold transition-all",
                  selected && !showFeedback
                    ? "border-[#ff5734] bg-[#ff5734]/8 text-[#151313]"
                    : "border-transparent bg-[#f7f7f5] text-[#151313] hover:bg-[#ecece7]",
                  showFeedback &&
                    isCorrectOpt &&
                    "border-emerald-500 bg-emerald-50 text-emerald-950",
                  showFeedback &&
                    selected &&
                    !showFeedback.isCorrect &&
                    "border-[#ff5734] bg-[#ff5734]/12 text-[#151313]"
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                    selected && !showFeedback
                      ? "bg-[#ff5734] text-white"
                      : "bg-white text-[#151313]"
                  )}
                >
                  {String.fromCharCode(65 + idx)}
                </span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>
      )}

      {type === "reorder" && payloadJson.tokens && (
        <div className="space-y-3">
          <div className="flex min-h-[58px] flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed border-[#151313]/20 bg-[#f7f7f5] p-3">
            {selectedTokens.length === 0 ? (
              <span className="text-xs text-[#151313]/45">
                Ketuk potongan kata di bawah sesuai urutan kalimat yang benar...
              </span>
            ) : (
              selectedTokens.map((tok, i) => (
                <button
                  key={`${tok}-${i}`}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleToggleToken(tok)}
                  className="rounded-xl bg-[#151313] px-3.5 py-1.5 text-sm font-semibold text-white"
                >
                  {tok}
                </button>
              ))
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {payloadJson.tokens.map((tok, i) => {
              const used = selectedTokens.includes(tok);
              return (
                <button
                  key={`${tok}-${i}`}
                  type="button"
                  disabled={disabled || used}
                  onClick={() => handleToggleToken(tok)}
                  className={cn(
                    "rounded-xl px-3.5 py-2 text-sm font-semibold transition-all",
                    used
                      ? "bg-[#f7f7f5] text-[#151313]/25 cursor-not-allowed"
                      : "bg-[#fccc42]/30 text-[#151313] hover:bg-[#fccc42]/60"
                  )}
                >
                  {tok}
                </button>
              );
            })}
            {selectedTokens.length > 0 && !disabled && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-semibold text-[#151313]/60 hover:text-[#151313]"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
            )}
          </div>
        </div>
      )}

      {type === "fill_blank" && (
        <div>
          <input
            type="text"
            value={value}
            disabled={disabled}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Ketik jawabanmu (Hiragana atau Romaji)..."
            className="w-full rounded-2xl border-2 border-[#151313]/15 bg-[#f7f7f5] px-4 py-3 text-sm font-medium text-[#151313] outline-none focus:border-[#ff5734] focus:bg-white disabled:opacity-60"
          />
        </div>
      )}

      {showFeedback && (
        <div
          className={cn(
            "rounded-2xl p-4 text-sm",
            showFeedback.isCorrect
              ? "bg-emerald-50 text-emerald-950"
              : "bg-[#fccc42]/25 text-[#151313]"
          )}
        >
          <p className="font-bold">
            {showFeedback.isCorrect
              ? "Tepat sekali!"
              : `Belum tepat — Jawaban benar: ${showFeedback.correctAnswer}`}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#151313]/80">
            {showFeedback.explanation}
          </p>
        </div>
      )}
    </div>
  );
}
