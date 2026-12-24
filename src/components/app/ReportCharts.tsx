"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";
import { SKILL_LABELS, type SkillType } from "@/types";

interface ReportChartsProps {
  skills: { skill: string; percent: number; correct: number; total: number }[];
  weeklyTrend: { label: string; score: number; date: string }[];
}

export function ReportCharts({ skills, weeklyTrend }: ReportChartsProps) {
  const skillChartData = skills.map((s) => ({
    name: (SKILL_LABELS[s.skill as SkillType] || s.skill).split(" ")[0],
    skor: s.percent,
  }));

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="rounded-3xl bg-white p-6">
        <h2 className="font-display text-base font-bold text-[#151313]">
          Skor per Kemampuan (%)
        </h2>
        <p className="text-xs text-[#151313]/55">
          Kana, Kosakata, Tata Bahasa, Membaca, dan Choukai
        </p>
        <div className="mt-4 h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={skillChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ecece7" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#151313" }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#151313" }} />
              <Tooltip />
              <Bar dataKey="skor" fill="#be94f5" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-3xl bg-white p-6">
        <h2 className="font-display text-base font-bold text-[#151313]">
          Tren Nilai Evaluasi Terbaru
        </h2>
        <p className="text-xs text-[#151313]/55">
          Perkembangan nilai dari kuis harian, ujian bab, dan try out
        </p>
        <div className="mt-4 h-56 w-full">
          {weeklyTrend.length === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-[#151313]/45">
              Kerjakan kuis atau try out untuk melihat grafik tren.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ecece7" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#151313" }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#151313" }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#ff5734"
                  strokeWidth={3}
                  dot={{ r: 5, fill: "#ff5734" }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
