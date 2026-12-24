"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  BookOpen,
  RotateCw,
  FileCheck2,
  BarChart3,
  LogOut,
  Shield,
  Flame,
  Menu,
  X,
  Languages,
  Heart,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { SessionPayload } from "@/lib/auth";
import { PageTransition } from "@/components/ui/PageTransition";
import {
  DonationModal,
  getHasDonated,
  getRemainingSnoozeMs,
  setSnooze30Minutes,
  setUserHasDonated,
} from "@/components/app/DonationModal";

const NAV_ITEMS = [
  { href: "/app", label: "Beranda", icon: Home, exact: true, mobileBar: true },
  { href: "/app/kana", label: "Huruf Kana", icon: Languages, mobileBar: true },
  {
    href: "/app/courses",
    label: "Kursus",
    icon: BookOpen,
    matchPrefixes: ["/app/courses", "/app/learn"],
    mobileBar: true,
  },
  { href: "/app/review", label: "Review", icon: RotateCw, mobileBar: true },
  {
    href: "/app/tryout",
    label: "Try Out",
    icon: FileCheck2,
    matchPrefixes: ["/app/tryout", "/app/exam"],
    mobileBar: false,
  },
  { href: "/app/report", label: "Rapor", icon: BarChart3, mobileBar: true },
];

interface StudentShellProps {
  session: SessionPayload;
  streakCount: number;
  dueReviewCount: number;
  overallPercent: number;
  children: React.ReactNode;
}

export function StudentShell({
  session,
  streakCount,
  dueReviewCount,
  overallPercent,
  children,
}: StudentShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [donationOpen, setDonationOpen] = useState(false);
  const [hasDonated, setHasDonated] = useState(false);

  // Auto-show on every new website visit if user has NOT donated yet,
  // and re-open after 30 minutes if they clicked "Ingatkan saya nanti dalam 30 menit"
  useEffect(() => {
    const donated = getHasDonated();
    setHasDonated(donated);
    if (donated || session.role !== "student") return;
    if (
      pathname.startsWith("/app/exam") ||
      pathname.startsWith("/app/placement")
    )
      return;

    const remainingMs = getRemainingSnoozeMs();
    const delay = remainingMs > 0 ? remainingMs : 900;
    const t = setTimeout(() => {
      if (!getHasDonated()) {
        setDonationOpen(true);
      }
    }, delay);
    return () => clearTimeout(t);
  }, [session.role, pathname, donationOpen]);

  const handleSnooze30Min = () => {
    setSnooze30Minutes();
    setDonationOpen(false);
  };

  const handleMarkDonated = () => {
    setUserHasDonated();
    setHasDonated(true);
    setDonationOpen(false);
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const isNavActive = (item: (typeof NAV_ITEMS)[number]) => {
    if (item.exact) return pathname === item.href;
    if (item.matchPrefixes) {
      return item.matchPrefixes.some((p) => pathname.startsWith(p));
    }
    return pathname.startsWith(item.href);
  };

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#151313] px-4 py-5 text-white">
      <div className="space-y-6">
        {/* Brand */}
        <div className="flex items-center justify-between px-1.5">
          <Link
            href="/app"
            onClick={() => setDrawerOpen(false)}
            className="flex flex-col gap-1"
          >
            <img
              src="/icon/logo-hajime-dark.svg"
              alt="Hajime"
              className="h-8 w-auto self-start"
            />
            <span className="text-[10px] font-medium text-white/45">
              @belajardihajime
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="rounded-lg p-1.5 text-white/60 hover:bg-white/10 lg:hidden"
            aria-label="Tutup menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
                className={cn(
                  "flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-xs font-semibold transition-all",
                  active
                    ? "bg-[#ff5734] text-white"
                    : "text-white/65 hover:bg-white/8 hover:text-white"
                )}
              >
                <span className="flex items-center gap-3">
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.href === "/app/review" && dueReviewCount > 0 && (
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-bold",
                      active
                        ? "bg-white text-[#ff5734]"
                        : "bg-[#be94f5] text-[#151313]"
                    )}
                  >
                    {dueReviewCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Streak & Progress Widget */}
        <div className="rounded-2xl bg-white/[0.06] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#fccc42]">
              <Flame className="h-4 w-4 fill-current" /> {streakCount} Hari Streak
            </span>
            <span className="text-xs font-bold text-white/80">
              {overallPercent}%
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-[#fccc42] transition-all"
              style={{ width: `${Math.max(4, overallPercent)}%` }}
            />
          </div>
          <p className="text-[11px] leading-relaxed text-white/50">
            Selesaikan review &amp; minimal 1 kuis hari ini agar streak tetap
            menyala.
          </p>
        </div>
      </div>

      {/* Footer / User */}
      <div className="space-y-2 border-t border-white/10 pt-4">
        <button
          type="button"
          onClick={() => {
            setDrawerOpen(false);
            setDonationOpen(true);
          }}
          className="flex w-full items-center justify-between rounded-2xl bg-[#fccc42]/15 px-3.5 py-2.5 text-xs font-bold text-[#fccc42] transition-colors hover:bg-[#fccc42]/25"
        >
          <span className="flex items-center gap-2.5">
            <Heart className="h-4 w-4 fill-[#ff5734] text-[#ff5734]" />
            Dukung Project
          </span>
          <span className="rounded-full bg-[#fccc42]/20 px-2 py-0.5 text-[10px]">
            Donasi
          </span>
        </button>
        {session.role === "admin" && (
          <Link
            href="/admin"
            onClick={() => setDrawerOpen(false)}
            className="flex items-center gap-2.5 rounded-2xl bg-[#be94f5]/15 px-3.5 py-2.5 text-xs font-bold text-[#be94f5] hover:bg-[#be94f5]/25"
          >
            <Shield className="h-4 w-4" /> Panel Admin
          </Link>
        )}
        <div className="flex items-center justify-between rounded-2xl bg-white/[0.05] px-3 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-white">
              {session.name}
            </p>
            <p className="truncate text-[10px] text-white/45">{session.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Keluar"
            className="ml-2 shrink-0 rounded-xl p-2 text-white/60 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f7f7f5] text-[#151313]">
      {/* Desktop Fixed Left Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        {SidebarContent}
      </aside>

      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#151313]/8 bg-white px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="rounded-xl bg-[#f7f7f5] p-2 text-[#151313]"
            aria-label="Buka menu navigasi"
          >
            <Menu className="h-4 w-4" />
          </button>
          <Link href="/app" className="flex items-center">
            <img
              src="/icon/logo-hajime.svg"
              alt="Hajime"
              className="h-7 w-auto"
            />
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#fccc42]/30 px-2.5 py-1 text-xs font-bold text-[#151313]">
            <Flame className="h-3.5 w-3.5 text-[#ff5734]" /> {streakCount}
          </span>
        </div>
      </header>

      {/* Mobile Drawer Overlay (GPU slide-in, no heavy backdrop-blur) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="animate-fade-in fixed inset-0 bg-[#151313]/55"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="animate-drawer-left fixed inset-y-0 left-0 w-72 max-w-[85vw] shadow-2xl">
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="pb-20 lg:pl-64 lg:pb-10">
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          <PageTransition>{children}</PageTransition>
        </main>
      </div>

      {/* Mobile Bottom Navigation (360px friendly) */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[#151313]/10 bg-white lg:hidden">
        <div className="grid grid-cols-5">
          {NAV_ITEMS.filter((i) => i.mobileBar).map((item) => {
            const active = isNavActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative flex flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-bold transition-colors",
                  active ? "text-[#ff5734]" : "text-[#151313]/50"
                )}
              >
                <item.icon className="h-4 w-4" />
                <span>{item.label}</span>
                {item.href === "/app/review" && dueReviewCount > 0 && (
                  <span className="absolute right-3 top-1.5 h-2 w-2 rounded-full bg-[#be94f5]" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Voluntary Support / Donation Modal */}
      <DonationModal
        open={donationOpen}
        onClose={() => setDonationOpen(false)}
        onSnooze30Min={handleSnooze30Min}
        onMarkDonated={handleMarkDonated}
        hasDonated={hasDonated}
        userName={session.name}
      />
    </div>
  );
}
