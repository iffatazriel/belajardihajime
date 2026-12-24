import type { ExamAttempt, ExamKind, SkillType } from "@/types";

export interface ExamCooldownInfo {
  blocked: boolean;
  cooldownHours: number;
  retryAt: string | null;
  remainingMs: number;
  lastScorePercent: number | null;
  weakSkills: SkillType[];
}

export function extractWeakSkills(
  breakdown: Record<string, { correct: number; total: number }> | null | undefined,
  threshold = 70
): SkillType[] {
  if (!breakdown) return [];
  const weak: SkillType[] = [];
  for (const [skill, stat] of Object.entries(breakdown)) {
    if (stat.total <= 0) continue;
    const pct = Math.round((stat.correct / stat.total) * 100);
    if (pct < threshold) {
      weak.push(skill as SkillType);
    }
  }
  return weak;
}

export function evaluateExamCooldown(
  kind: ExamKind,
  latestSubmittedAttempt: ExamAttempt | null | undefined
): ExamCooldownInfo {
  const cooldownHours =
    kind === "chapter_exam" ? 24 : kind === "level_exam" ? 24 * 7 : 0;

  if (
    cooldownHours === 0 ||
    !latestSubmittedAttempt ||
    !latestSubmittedAttempt.submittedAt ||
    latestSubmittedAttempt.passed !== false
  ) {
    return {
      blocked: false,
      cooldownHours,
      retryAt: null,
      remainingMs: 0,
      lastScorePercent: latestSubmittedAttempt?.scorePercent ?? null,
      weakSkills: [],
    };
  }

  const submittedMs = new Date(latestSubmittedAttempt.submittedAt).getTime();
  const retryMs = submittedMs + cooldownHours * 60 * 60 * 1000;
  const remainingMs = retryMs - Date.now();
  const weakSkills = extractWeakSkills(
    latestSubmittedAttempt.skillBreakdownJson,
    70
  );

  if (remainingMs <= 0) {
    return {
      blocked: false,
      cooldownHours,
      retryAt: null,
      remainingMs: 0,
      lastScorePercent: latestSubmittedAttempt.scorePercent,
      weakSkills,
    };
  }

  return {
    blocked: true,
    cooldownHours,
    retryAt: new Date(retryMs).toISOString(),
    remainingMs,
    lastScorePercent: latestSubmittedAttempt.scorePercent,
    weakSkills,
  };
}

export function evaluateExamPass(params: {
  kind: ExamKind;
  refId: string;
  scorePercent: number;
  jlptScore: number;
  skillBreakdown: Record<string, { correct: number; total: number }>;
}): {
  passed: boolean;
  passThreshold: number;
  failedSections: SkillType[];
  weakSkills: SkillType[];
  nextLevelId: string | null;
} {
  const { kind, refId, scorePercent, jlptScore, skillBreakdown } = params;
  const weakSkills = extractWeakSkills(skillBreakdown, 70);

  if (kind === "daily_quiz") {
    return {
      passed: scorePercent >= 80,
      passThreshold: 80,
      failedSections: [],
      weakSkills,
      nextLevelId: null,
    };
  }

  if (kind === "chapter_exam") {
    return {
      passed: scorePercent >= 75,
      passThreshold: 75,
      failedSections: [],
      weakSkills,
      nextLevelId: null,
    };
  }

  if (kind === "tryout_n5") {
    return {
      passed: jlptScore >= 80,
      passThreshold: 80,
      failedSections: extractWeakSkills(skillBreakdown, 50),
      weakSkills,
      nextLevelId: null,
    };
  }

  if (kind === "level_exam") {
    // PRD: Level 0 requires >= 90% Kana; Level N5+ requires >= 70% total AND >= 50% per section
    const passThreshold = refId === "level-0" ? 90 : 70;
    const failedSections = extractWeakSkills(skillBreakdown, 50);
    const passed = scorePercent >= passThreshold && failedSections.length === 0;
    const nextLevelId = passed
      ? refId === "level-0"
        ? "level-n5"
        : refId === "level-n5"
          ? "level-n4"
          : null
      : null;

    return {
      passed,
      passThreshold,
      failedSections,
      weakSkills,
      nextLevelId,
    };
  }

  return {
    passed: scorePercent >= 60,
    passThreshold: 60,
    failedSections: [],
    weakSkills,
    nextLevelId: null,
  };
}

export function formatRemainingDuration(ms: number): string {
  if (ms <= 0) return "0 menit";
  const totalMinutes = Math.ceil(ms / (60 * 1000));
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const mins = totalMinutes % 60;

  if (days > 0) return `${days} hari ${hours} jam`;
  if (hours > 0) return `${hours} jam ${mins} menit`;
  return `${mins} menit`;
}
