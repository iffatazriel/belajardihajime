"use client";

import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Download,
  Heart,
  Loader2,
  MessageSquarePlus,
  QrCode,
  Send,
  Wallet,
  X,
} from "lucide-react";
import type { FeedbackCategory } from "@/types";
import { cn } from "@/lib/utils";

const DONATED_KEY = "nihongo_donation_completed_v1";
const SNOOZE_KEY = "nihongo_donation_snooze_until";
export const DONATION_SNOOZE_MS = 30 * 60 * 1000; // 30 minutes

interface DonationModalProps {
  open: boolean;
  onClose: () => void;
  onSnooze30Min: () => void;
  onMarkDonated: () => void;
  hasDonated: boolean;
  userName?: string;
}

const FEEDBACK_CATEGORIES: Array<{
  id: FeedbackCategory;
  label: string;
  placeholder: string;
}> = [
  {
    id: "saran",
    label: "Saran & Kritik",
    placeholder:
      "Tulis saran perbaikan, kritik tampilan, atau ide fitur yang menurutmu bakal membantu belajar...",
  },
  {
    id: "materi",
    label: "Request Materi",
    placeholder:
      "Tulis materi, bab N5, kanji, atau jenis latihan choukai yang ingin kamu minta ditambahkan...",
  },
  {
    id: "bug",
    label: "Lapor Bug",
    placeholder:
      "Ceritakan kendala/error yang kamu temui dan di halaman mana munculnya...",
  },
];

export function DonationModal({
  open,
  onClose,
  onSnooze30Min,
  onMarkDonated,
  hasDonated,
  userName,
}: DonationModalProps) {
  const [modalTab, setModalTab] = useState<"donate" | "feedback">("donate");
  const [payMethod, setPayMethod] = useState<"saweria" | "qris">("saweria");
  const [category, setCategory] = useState<FeedbackCategory>("saran");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [fbError, setFbError] = useState("");
  const [fbSent, setFbSent] = useState(false);

  const donationUrl =
    process.env.NEXT_PUBLIC_DONATION_URL?.trim() || "https://saweria.co/";
  const platformName =
    process.env.NEXT_PUBLIC_DONATION_PLATFORM?.trim() || "Saweria";
  const qrImageUrl =
    process.env.NEXT_PUBLIC_DONATION_QR_URL?.trim() || "/qris-branded.png";

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onSnooze30Min();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onSnooze30Min]);

  if (!open) return null;

  const firstName = userName?.trim().split(" ")[0];
  const activeCat =
    FEEDBACK_CATEGORIES.find((c) => c.id === category) ||
    FEEDBACK_CATEGORIES[0];

  const handleSendFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    setFbError("");
    if (message.trim().length < 5) {
      setFbError("Tuliskan minimal 5 karakter ya.");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, message }),
      });
      const out = await res.json();
      if (!res.ok) {
        setFbError(out.error || "Gagal mengirim masukan.");
        return;
      }
      setFbSent(true);
      setMessage("");
    } catch {
      setFbError("Koneksi bermasalah. Coba lagi.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="donation-modal-title"
    >
      {/* Backdrop */}
      <div
        className="animate-fade-in fixed inset-0 bg-[#151313]/60"
        onClick={onSnooze30Min}
      />

      {/* Compact, Balanced Modal Card */}
      <div className="animate-tab-in relative z-10 max-h-[92vh] w-full max-w-[430px] overflow-y-auto rounded-[28px] bg-white p-6 shadow-2xl sm:p-7">
        {/* Top Bar: Icon + Close */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#fccc42] text-[#151313]">
              <Heart className="h-5 w-5 fill-[#ff5734] text-[#ff5734]" />
            </span>
            <div>
              <span className="inline-block rounded-full bg-[#be94f5]/25 px-2.5 py-0.5 text-[11px] font-bold text-[#151313]">
                100% Gratis · Dukungan Sukarela
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onSnooze30Min}
            aria-label="Tutup"
            className="rounded-full p-2 text-[#151313]/45 transition-colors hover:bg-[#f7f7f5] hover:text-[#151313]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Heading */}
        <div className="mt-4">
          <h2
            id="donation-modal-title"
            className="font-display text-xl font-bold leading-snug text-[#151313]"
          >
            {firstName
              ? `Halo ${firstName}, bantu kembangkan Hajime!`
              : "Dukung Pengembangan Hajime"}
          </h2>
        </div>

        {/* Clean 2-Tab Switcher: Donasi | Saran & Materi */}
        <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-full bg-[#f7f7f5] p-1 text-xs">
          <button
            type="button"
            onClick={() => setModalTab("donate")}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 rounded-full py-2 font-bold transition-colors",
              modalTab === "donate"
                ? "bg-[#151313] text-white"
                : "text-[#151313]/65 hover:text-[#151313]"
            )}
          >
            <Heart className="h-3.5 w-3.5" /> Donasi
          </button>
          <button
            type="button"
            onClick={() => {
              setModalTab("feedback");
              setFbSent(false);
            }}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 rounded-full py-2 font-bold transition-colors",
              modalTab === "feedback"
                ? "bg-[#151313] text-white"
                : "text-[#151313]/65 hover:text-[#151313]"
            )}
          >
            <MessageSquarePlus className="h-3.5 w-3.5" /> Saran &amp; Materi
          </button>
        </div>

        {/* TAB 1: DONASI (Default: Saweria, opsi kedua: QRIS) */}
        {modalTab === "donate" && (
          <div key="modal-donate" className="animate-tab-in mt-4 space-y-4">
            <p className="text-xs leading-relaxed text-[#151313]/65 sm:text-[13px]">
              Seluruh materi di platform ini <strong>gratis tanpa bayar</strong>.
              Pilih metode dukungan yang paling nyaman buatmu:
            </p>

            {/* Payment Method Switcher: Saweria (default) vs QRIS */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setPayMethod("saweria")}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-2xl border-2 px-3 py-2.5 font-bold transition-all",
                  payMethod === "saweria"
                    ? "border-[#ff5734] bg-[#ff5734]/8 text-[#151313]"
                    : "border-transparent bg-[#f7f7f5] text-[#151313]/65 hover:bg-[#fccc42]/25"
                )}
              >
                <Wallet
                  className={cn(
                    "h-4 w-4",
                    payMethod === "saweria"
                      ? "text-[#ff5734]"
                      : "text-[#151313]/55"
                  )}
                />
                {platformName}
              </button>
              <button
                type="button"
                onClick={() => setPayMethod("qris")}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-2xl border-2 px-3 py-2.5 font-bold transition-all",
                  payMethod === "qris"
                    ? "border-[#ff5734] bg-[#ff5734]/8 text-[#151313]"
                    : "border-transparent bg-[#f7f7f5] text-[#151313]/65 hover:bg-[#fccc42]/25"
                )}
              >
                <QrCode
                  className={cn(
                    "h-4 w-4",
                    payMethod === "qris" ? "text-[#ff5734]" : "text-[#151313]/55"
                  )}
                />
                QRIS Langsung
              </button>
            </div>

            {payMethod === "saweria" ? (
              <div
                key="pay-saweria"
                className="animate-tab-in space-y-4 rounded-2xl bg-[#f7f7f5] p-5 text-center"
              >
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fccc42] text-[#151313]">
                  <Wallet className="h-6 w-6" />
                </span>
                <div className="space-y-1">
                  <p className="font-display text-base font-bold text-[#151313]">
                    Dukung lewat {platformName}
                  </p>
                  <p className="text-xs leading-relaxed text-[#151313]/65">
                    Bisa langsung pakai GoPay, OVO, DANA, ShopeePay, LinkAja,
                    atau QRIS sekaligus tulis pesan dukungan.
                  </p>
                </div>
                <a
                  href={donationUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={onSnooze30Min}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#ff5734] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#e54726]"
                >
                  Buka Halaman {platformName}
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            ) : (
              <div
                key="pay-qris"
                className="animate-tab-in flex flex-col items-center rounded-2xl bg-[#f7f7f5] p-4 text-center"
              >
                <img
                  src={qrImageUrl}
                  alt="QRIS Dukungan Hajime"
                  className="w-full max-w-[235px] rounded-2xl shadow-sm"
                />
                <a
                  href={qrImageUrl}
                  download="QRIS-Hajime.png"
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#151313] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#ff5734]"
                >
                  <Download className="h-3.5 w-3.5" /> Simpan Gambar QRIS
                </a>
                <p className="mt-2 text-[11px] text-[#151313]/55">
                  Scan langsung dari DANA, GoPay, OVO, ShopeePay, atau Mobile
                  Banking, lalu isi nominal seikhlasnya.
                </p>
              </div>
            )}

            <div className="space-y-1.5 pt-1 text-center">
              <button
                type="button"
                onClick={onSnooze30Min}
                className="w-full rounded-full py-2 text-xs font-semibold text-[#151313]/60 transition-colors hover:text-[#151313]"
              >
                Ingatkan saya nanti dalam 30 menit, lanjut belajar gratis
              </button>

              {!hasDonated && (
                <button
                  type="button"
                  onClick={onMarkDonated}
                  className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold text-emerald-700 transition-colors hover:bg-emerald-50"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Saya sudah pernah
                  berdonasi (jangan tampilkan otomatis)
                </button>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: SARAN / KRITIK / REQUEST MATERI */}
        {modalTab === "feedback" && (
          <div key="modal-feedback" className="animate-tab-in mt-4 space-y-4">
            {fbSent ? (
              <div className="space-y-3 rounded-2xl bg-emerald-50 p-5 text-center text-xs text-emerald-950">
                <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-600" />
                <p className="font-display text-base font-bold">
                  Terima kasih banyak masukannya!
                </p>
                <p className="text-emerald-900/80">
                  Pesanmu sudah masuk ke panel pengembang dan akan jadi bahan
                  perbaikan berikutnya.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-1 rounded-full bg-[#151313] px-5 py-2 font-bold text-white"
                >
                  Lanjut Belajar
                </button>
              </div>
            ) : (
              <form onSubmit={handleSendFeedback} className="space-y-3.5">
                <p className="text-xs leading-relaxed text-[#151313]/65">
                  Punya kritik, ide fitur, atau request materi/soal tambahan?
                  Tulis langsung untuk pengembang:
                </p>

                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  {FEEDBACK_CATEGORIES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCategory(c.id)}
                      className={cn(
                        "rounded-full px-3 py-1.5 font-bold transition-colors",
                        category === c.id
                          ? "bg-[#fccc42] text-[#151313]"
                          : "bg-[#f7f7f5] text-[#151313]/65 hover:bg-[#f7f7f5]/80"
                      )}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={activeCat.placeholder}
                  className="w-full resize-none rounded-2xl border-2 border-[#151313]/10 bg-[#f7f7f5] p-3.5 text-xs font-medium leading-relaxed text-[#151313] placeholder:text-[#151313]/40 outline-none focus:border-[#ff5734] focus:bg-white"
                />

                {fbError && (
                  <p className="rounded-xl bg-[#ff5734]/12 px-3 py-2 text-xs font-semibold text-[#ff5734]">
                    {fbError}
                  </p>
                )}

                <div className="space-y-2">
                  <button
                    type="submit"
                    disabled={sending || !message.trim()}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#ff5734] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#e54726] disabled:opacity-50"
                  >
                    {sending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    Kirim ke Pengembang
                  </button>
                  <button
                    type="button"
                    onClick={onSnooze30Min}
                    className="w-full rounded-full py-2 text-xs font-semibold text-[#151313]/55 hover:text-[#151313]"
                  >
                    Ingatkan saya nanti dalam 30 menit, lanjut belajar gratis
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function getHasDonated(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(DONATED_KEY) === "1";
  } catch {
    return false;
  }
}

export function setUserHasDonated() {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(DONATED_KEY, "1");
    sessionStorage.removeItem(SNOOZE_KEY);
  } catch {}
}

export function getRemainingSnoozeMs(): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = sessionStorage.getItem(SNOOZE_KEY);
    if (!raw) return 0;
    const until = Number(raw);
    if (Number.isNaN(until)) return 0;
    return Math.max(0, until - Date.now());
  } catch {
    return 0;
  }
}

export function setSnooze30Minutes() {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(
      SNOOZE_KEY,
      String(Date.now() + DONATION_SNOOZE_MS)
    );
  } catch {}
}
