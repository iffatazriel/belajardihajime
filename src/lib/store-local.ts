import fs from "fs";
import path from "path";
import crypto from "crypto";
import { createInitialSeedData, type LocalDatabase } from "@/db/seed-data";
import {
  REVIEW_INTERVAL_DAYS,
  type Announcement,
  type Chapter,
  type Cohort,
  type ExamAttempt,
  type ExamKind,
  type FeedbackCategory,
  type FeedbackItem,
  type Lesson,
  type LessonProgress,
  type Level,
  type Question,
  type ReviewItem,
  type UserRecord,
} from "@/types";
import { daysSince, shuffleArray } from "./utils";
import { gradeQuestions } from "./scoring";
import {
  evaluateExamCooldown,
  evaluateExamPass,
  type ExamCooldownInfo,
} from "./exam-rules";

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "lpk-db.json");

function ensureStore(): LocalDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    const seed = createInitialSeedData();
    fs.writeFileSync(DATA_FILE, JSON.stringify(seed, null, 2), "utf-8");
    return seed;
  }
  try {
    const raw = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(raw) as LocalDatabase;
  } catch {
    const seed = createInitialSeedData();
    fs.writeFileSync(DATA_FILE, JSON.stringify(seed, null, 2), "utf-8");
    return seed;
  }
}

function saveStore(db: LocalDatabase) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2), "utf-8");
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function updateStreakIfEligible(user: UserRecord) {
  const today = todayStr();
  if (user.lastReviewDate === today && user.lastQuizDate === today) {
    const prevActiveDay = user.lastActiveAt.slice(0, 10);
    if (prevActiveDay !== today || user.streakCount === 0) {
      user.streakCount += 1;
    }
  }
  user.lastActiveAt = new Date().toISOString();
}

export const localStore = {
  // --- USERS ---
  async findUserByEmail(email: string): Promise<UserRecord | undefined> {
    const db = ensureStore();
    return db.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );
  },

  async findUserById(id: string): Promise<UserRecord | undefined> {
    const db = ensureStore();
    return db.users.find((u) => u.id === id);
  },

  async createUser(input: {
    name: string;
    email: string;
    passwordHash: string;
    role?: "student" | "admin";
    cohortId?: string | null;
  }): Promise<UserRecord> {
    const db = ensureStore();
    const user: UserRecord = {
      id: `user-${crypto.randomUUID().slice(0, 8)}`,
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      passwordHash: input.passwordHash,
      role: input.role || "student",
      cohortId: input.cohortId ?? db.cohorts[0]?.id ?? null,
      currentLevelId: "level-0",
      placementDone: false,
      dailyTargetMinutes: 60,
      streakCount: 0,
      lastActiveAt: new Date().toISOString(),
      lastReviewDate: null,
      lastQuizDate: null,
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    saveStore(db);
    return user;
  },

  async findOrCreateGoogleUser(input: {
    email: string;
    name: string;
  }): Promise<UserRecord> {
    const db = ensureStore();
    const normEmail = input.email.trim().toLowerCase();
    const existing = db.users.find((u) => u.email.toLowerCase() === normEmail);
    if (existing) {
      existing.lastActiveAt = new Date().toISOString();
      saveStore(db);
      return existing;
    }
    const user: UserRecord = {
      id: `user-${crypto.randomUUID().slice(0, 8)}`,
      name: input.name.trim() || normEmail.split("@")[0],
      email: normEmail,
      passwordHash: `oauth-google:${crypto.randomBytes(24).toString("hex")}`,
      role: "student",
      cohortId: db.cohorts[0]?.id ?? null,
      currentLevelId: "level-0",
      placementDone: false,
      dailyTargetMinutes: 60,
      streakCount: 0,
      lastActiveAt: new Date().toISOString(),
      lastReviewDate: null,
      lastQuizDate: null,
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    saveStore(db);
    return user;
  },

  async createPasswordResetToken(
    email: string
  ): Promise<{ token: string; user: UserRecord } | null> {
    const db = ensureStore();
    const user = db.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (!user) return null;

    const rawToken = crypto.randomBytes(24).toString("hex");
    const tokenHash = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    if (!db.passwordResetTokens) db.passwordResetTokens = [];
    db.passwordResetTokens.push({
      id: `prt-${crypto.randomUUID().slice(0, 8)}`,
      userId: user.id,
      tokenHash,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      usedAt: null,
      createdAt: new Date().toISOString(),
    });
    saveStore(db);
    return { token: rawToken, user };
  },

  async resetPasswordWithToken(
    rawToken: string,
    newPasswordHash: string
  ): Promise<boolean> {
    const db = ensureStore();
    const tokenHash = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    const record = (db.passwordResetTokens || []).find(
      (t) =>
        t.tokenHash === tokenHash &&
        !t.usedAt &&
        new Date(t.expiresAt).getTime() > Date.now()
    );
    if (!record) return false;

    const user = db.users.find((u) => u.id === record.userId);
    if (!user) return false;

    user.passwordHash = newPasswordHash;
    record.usedAt = new Date().toISOString();
    saveStore(db);
    return true;
  },

  async completePlacement(
    userId: string,
    targetLevelId: string,
    dailyTargetMinutes: number
  ): Promise<UserRecord | null> {
    const db = ensureStore();
    const user = db.users.find((u) => u.id === userId);
    if (!user) return null;
    user.currentLevelId = targetLevelId;
    user.placementDone = true;
    user.dailyTargetMinutes = dailyTargetMinutes;
    user.lastActiveAt = new Date().toISOString();
    saveStore(db);
    return user;
  },

  // --- CURRICULUM & QUESTIONS ---
  async getCurriculum(): Promise<{
    levels: Level[];
    chapters: Chapter[];
    lessons: Lesson[];
  }> {
    const db = ensureStore();
    return {
      levels: [...db.levels].sort((a, b) => a.orderIndex - b.orderIndex),
      chapters: [...db.chapters].sort((a, b) => a.orderIndex - b.orderIndex),
      lessons: [...db.lessons].sort((a, b) => a.orderIndex - b.orderIndex),
    };
  },

  async getChapterById(id: string): Promise<Chapter | null> {
    const db = ensureStore();
    return db.chapters.find((c) => c.id === id) || null;
  },

  async getLevelById(id: string): Promise<Level | null> {
    const db = ensureStore();
    return db.levels.find((lv) => lv.id === id) || null;
  },

  async getExamCooldownStatus(
    userId: string,
    kind: ExamKind,
    refId: string
  ): Promise<ExamCooldownInfo> {
    const db = ensureStore();
    const latest = db.examAttempts
      .filter(
        (a) =>
          a.userId === userId &&
          a.kind === kind &&
          a.refId === refId &&
          Boolean(a.submittedAt)
      )
      .sort(
        (a, b) =>
          new Date(b.submittedAt!).getTime() - new Date(a.submittedAt!).getTime()
      )[0];
    return evaluateExamCooldown(kind, latest);
  },

  async getPlacementQuestions(): Promise<Question[]> {
    const db = ensureStore();
    return db.questions.filter((q) => q.examScope === "placement");
  },

  async getQuestionById(id: string): Promise<Question | null> {
    const db = ensureStore();
    return db.questions.find((q) => q.id === id) || null;
  },

  async getUserTryoutHistory(userId: string): Promise<ExamAttempt[]> {
    const db = ensureStore();
    return db.examAttempts
      .filter(
        (a) =>
          a.userId === userId && a.kind === "tryout_n5" && Boolean(a.submittedAt)
      )
      .sort(
        (a, b) =>
          new Date(b.submittedAt!).getTime() - new Date(a.submittedAt!).getTime()
      );
  },

  async getLessonDetail(lessonId: string, userId: string) {
    const db = ensureStore();
    const lesson = db.lessons.find((l) => l.id === lessonId);
    if (!lesson) return null;
    const chapter = db.chapters.find((c) => c.id === lesson.chapterId) || null;
    const level = chapter
      ? db.levels.find((lv) => lv.id === chapter.levelId) || null
      : null;
    const progress =
      db.lessonProgress.find(
        (p) => p.userId === userId && p.lessonId === lessonId
      ) || null;
    const questions = db.questions.filter((q) => q.lessonId === lessonId);

    const chapterLessons = db.lessons
      .filter((l) => l.chapterId === lesson.chapterId)
      .sort((a, b) => a.orderIndex - b.orderIndex);
    const idx = chapterLessons.findIndex((l) => l.id === lessonId);
    const nextLesson = idx >= 0 ? chapterLessons[idx + 1] || null : null;

    return { lesson, chapter, level, progress, questions, nextLesson };
  },

  async saveVideoProgress(
    userId: string,
    lessonId: string,
    lastWatchedSec: number
  ): Promise<LessonProgress> {
    const db = ensureStore();
    let prog = db.lessonProgress.find(
      (p) => p.userId === userId && p.lessonId === lessonId
    );
    if (!prog) {
      prog = {
        id: `lp-${crypto.randomUUID().slice(0, 8)}`,
        userId,
        lessonId,
        lastWatchedSec: Math.max(0, Math.floor(lastWatchedSec)),
        completed: false,
        bestQuizScore: 0,
        updatedAt: new Date().toISOString(),
      };
      db.lessonProgress.push(prog);
    } else {
      prog.lastWatchedSec = Math.max(0, Math.floor(lastWatchedSec));
      prog.updatedAt = new Date().toISOString();
    }
    const user = db.users.find((u) => u.id === userId);
    if (user) user.lastActiveAt = new Date().toISOString();
    saveStore(db);
    return prog;
  },

  // --- SHELL SUMMARY (Lightweight for layout) ---
  async getStudentShellSummary(userId: string) {
    const db = ensureStore();
    const user = db.users.find((u) => u.id === userId);
    const nowMs = Date.now();
    const dueReviewCount = db.reviewItems.filter(
      (r) => r.userId === userId && new Date(r.nextReviewAt).getTime() <= nowMs
    ).length;
    const completedCount = db.lessonProgress.filter(
      (p) => p.userId === userId && p.completed
    ).length;
    const totalLessons = db.lessons.length;
    const overallPercent =
      totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

    return {
      streakCount: user?.streakCount ?? 0,
      dueReviewCount,
      overallPercent,
    };
  },

  // --- DASHBOARD ---
  async getStudentDashboard(userId: string) {
    const db = ensureStore();
    const user = db.users.find((u) => u.id === userId);
    if (!user) return null;

    const levels = [...db.levels].sort((a, b) => a.orderIndex - b.orderIndex);
    const chapters = [...db.chapters].sort((a, b) => a.orderIndex - b.orderIndex);
    const lessons = [...db.lessons].sort((a, b) => a.orderIndex - b.orderIndex);
    const progressList = db.lessonProgress.filter((p) => p.userId === userId);
    const completedIds = new Set(
      progressList.filter((p) => p.completed).map((p) => p.lessonId)
    );

    const nowMs = Date.now();
    const dueReviews = db.reviewItems.filter(
      (r) => r.userId === userId && new Date(r.nextReviewAt).getTime() <= nowMs
    );

    const currentChapters = chapters.filter(
      (c) => c.levelId === user.currentLevelId
    );
    const currentLessons = currentChapters.flatMap((c) =>
      lessons.filter((l) => l.chapterId === c.id)
    );

    const nextLesson =
      currentLessons.find((l) => !completedIds.has(l.id)) ||
      currentLessons[currentLessons.length - 1] ||
      lessons[0] ||
      null;

    const announcements = db.announcements
      .filter((a) => !a.cohortId || a.cohortId === user.cohortId)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

    const attempts = db.examAttempts
      .filter((a) => a.userId === userId && a.submittedAt)
      .sort(
        (a, b) =>
          new Date(b.submittedAt!).getTime() -
          new Date(a.submittedAt!).getTime()
      );

    return {
      user,
      levels,
      chapters,
      lessons,
      progressList,
      dueReviewCount: dueReviews.length,
      nextLesson,
      announcements,
      recentAttempts: attempts.slice(0, 5),
      cohort: db.cohorts.find((c) => c.id === user.cohortId) || null,
    };
  },

  // --- REVIEWS (F07: 1, 3, 7, 14, 30 days) ---
  async getDueReviews(userId: string) {
    const db = ensureStore();
    const nowMs = Date.now();
    const items = db.reviewItems
      .filter(
        (r) => r.userId === userId && new Date(r.nextReviewAt).getTime() <= nowMs
      )
      .map((item) => ({
        item,
        question: db.questions.find((q) => q.id === item.questionId) || null,
      }))
      .filter((x): x is { item: ReviewItem; question: Question } =>
        Boolean(x.question)
      );

    const upcomingCount = db.reviewItems.filter(
      (r) => r.userId === userId && new Date(r.nextReviewAt).getTime() > nowMs
    ).length;

    return { items, upcomingCount };
  },

  async submitReviewAnswer(
    userId: string,
    reviewItemId: string,
    isCorrect: boolean
  ): Promise<ReviewItem | null> {
    const db = ensureStore();
    const item = db.reviewItems.find(
      (r) => r.id === reviewItemId && r.userId === userId
    );
    if (!item) return null;

    if (isCorrect) {
      const nextStage = Math.min(
        item.stage + 1,
        REVIEW_INTERVAL_DAYS.length - 1
      );
      item.stage = nextStage;
      const days = REVIEW_INTERVAL_DAYS[nextStage];
      item.nextReviewAt = new Date(
        Date.now() + days * 24 * 60 * 60 * 1000
      ).toISOString();
    } else {
      item.stage = 0;
      item.wrongCount += 1;
      item.nextReviewAt = new Date(
        Date.now() + REVIEW_INTERVAL_DAYS[0] * 24 * 60 * 60 * 1000
      ).toISOString();
    }
    item.lastReviewedAt = new Date().toISOString();

    const user = db.users.find((u) => u.id === userId);
    if (user) {
      user.lastReviewDate = todayStr();
      updateStreakIfEligible(user);
    }
    saveStore(db);
    return item;
  },

  // --- EXAMS & QUIZZES (F06, F08, F09) ---
  async startExamAttempt(userId: string, kind: ExamKind, refId: string) {
    const db = ensureStore();

    let pool: Question[] = [];
    if (kind === "daily_quiz") {
      pool = db.questions.filter((q) => q.lessonId === refId);
    } else if (kind === "chapter_exam") {
      pool = db.questions.filter(
        (q) =>
          q.chapterId === refId &&
          (q.examScope === "chapter_exam" || q.examScope === "daily_quiz")
      );
    } else if (kind === "tryout_n5") {
      pool = db.questions.filter((q) => q.examScope === "tryout_n5");
    } else if (kind === "placement") {
      pool = db.questions.filter((q) => q.examScope === "placement");
    } else {
      pool = db.questions.filter((q) => q.levelId === refId);
    }

    const shuffled = shuffleArray(pool);
    const durationMin =
      kind === "tryout_n5"
        ? 30
        : kind === "level_exam"
          ? 25
          : kind === "chapter_exam"
            ? 15
            : 10;

    const now = new Date();
    const attempt: ExamAttempt = {
      id: `att-${crypto.randomUUID().slice(0, 8)}`,
      userId,
      kind,
      refId,
      questionOrderJson: shuffled.map((q) => q.id),
      answersJson: {},
      audioPlayedJson: [],
      startedAt: now.toISOString(),
      expiresAt: new Date(now.getTime() + durationMin * 60 * 1000).toISOString(),
      submittedAt: null,
      scorePercent: null,
      jlptScore: null,
      passed: null,
      skillBreakdownJson: null,
    };

    db.examAttempts.push(attempt);
    saveStore(db);

    return { attempt, questions: shuffled };
  },

  async saveAttemptState(
    userId: string,
    attemptId: string,
    answers: Record<string, string>,
    audioPlayed?: string[]
  ): Promise<ExamAttempt | null> {
    const db = ensureStore();
    const attempt = db.examAttempts.find(
      (a) => a.id === attemptId && a.userId === userId
    );
    if (!attempt || attempt.submittedAt) return null;
    attempt.answersJson = { ...attempt.answersJson, ...answers };
    if (audioPlayed) {
      attempt.audioPlayedJson = Array.from(
        new Set([...attempt.audioPlayedJson, ...audioPlayed])
      );
    }
    saveStore(db);
    return attempt;
  },

  async submitExamAttempt(
    userId: string,
    attemptId: string,
    answers: Record<string, string>
  ) {
    const db = ensureStore();
    const attempt = db.examAttempts.find(
      (a) => a.id === attemptId && a.userId === userId
    );
    if (!attempt) return null;

    const orderedQuestions = attempt.questionOrderJson
      .map((id) => db.questions.find((q) => q.id === id))
      .filter((q): q is Question => Boolean(q));

    const mergedAnswers = { ...attempt.answersJson, ...answers };
    const graded = gradeQuestions(orderedQuestions, mergedAnswers);

    const evaluation = evaluateExamPass({
      kind: attempt.kind,
      refId: attempt.refId,
      scorePercent: graded.scorePercent,
      jlptScore: graded.jlptScore,
      skillBreakdown: graded.skillBreakdown,
    });
    const { passed, passThreshold, failedSections, weakSkills, nextLevelId } =
      evaluation;

    attempt.answersJson = mergedAnswers;
    attempt.submittedAt = new Date().toISOString();
    attempt.scorePercent = graded.scorePercent;
    attempt.jlptScore =
      attempt.kind === "tryout_n5" ? graded.jlptScore : null;
    attempt.passed = passed;
    attempt.skillBreakdownJson = graded.skillBreakdown;

    for (const qId of graded.wrongQuestionIds) {
      const existing = db.reviewItems.find(
        (r) => r.userId === userId && r.questionId === qId
      );
      const nextAt = new Date(
        Date.now() + REVIEW_INTERVAL_DAYS[0] * 24 * 60 * 60 * 1000
      ).toISOString();
      if (existing) {
        existing.stage = 0;
        existing.wrongCount += 1;
        existing.nextReviewAt = nextAt;
      } else {
        db.reviewItems.push({
          id: `rev-${crypto.randomUUID().slice(0, 8)}`,
          userId,
          questionId: qId,
          stage: 0,
          nextReviewAt: nextAt,
          lastReviewedAt: null,
          wrongCount: 1,
        });
      }
    }

    if (attempt.kind === "daily_quiz") {
      let prog = db.lessonProgress.find(
        (p) => p.userId === userId && p.lessonId === attempt.refId
      );
      if (!prog) {
        prog = {
          id: `lp-${crypto.randomUUID().slice(0, 8)}`,
          userId,
          lessonId: attempt.refId,
          lastWatchedSec: 0,
          completed: passed,
          bestQuizScore: graded.scorePercent,
          updatedAt: new Date().toISOString(),
        };
        db.lessonProgress.push(prog);
      } else {
        prog.bestQuizScore = Math.max(prog.bestQuizScore, graded.scorePercent);
        if (passed) prog.completed = true;
        prog.updatedAt = new Date().toISOString();
      }
    }

    let promotedToLevelId: string | null = null;
    const user = db.users.find((u) => u.id === userId);
    if (user) {
      if (attempt.kind === "daily_quiz" && passed) {
        user.lastQuizDate = todayStr();
      }
      if (attempt.kind === "level_exam" && passed && nextLevelId) {
        user.currentLevelId = nextLevelId;
        promotedToLevelId = nextLevelId;
      }
      updateStreakIfEligible(user);
    }

    saveStore(db);

    return {
      attempt,
      questions: orderedQuestions,
      graded,
      passThreshold,
      failedSections,
      weakSkills,
      promotedToLevelId,
      cooldownHours:
        attempt.kind === "chapter_exam"
          ? 24
          : attempt.kind === "level_exam"
            ? 24 * 7
            : 0,
    };
  },

  // --- REPORT (F10) ---
  async getStudentReport(userId: string) {
    const db = ensureStore();
    const user = db.users.find((u) => u.id === userId);
    if (!user) return null;

    const attempts = db.examAttempts
      .filter((a) => a.userId === userId && a.submittedAt)
      .sort(
        (a, b) =>
          new Date(a.submittedAt!).getTime() -
          new Date(b.submittedAt!).getTime()
      );

    const skillTotals: Record<string, { correct: number; total: number }> = {
      kana: { correct: 0, total: 0 },
      vocab: { correct: 0, total: 0 },
      grammar: { correct: 0, total: 0 },
      reading: { correct: 0, total: 0 },
      listening: { correct: 0, total: 0 },
    };

    for (const att of attempts) {
      if (!att.skillBreakdownJson) continue;
      for (const [skill, stat] of Object.entries(att.skillBreakdownJson)) {
        if (!skillTotals[skill]) skillTotals[skill] = { correct: 0, total: 0 };
        skillTotals[skill].correct += stat.correct;
        skillTotals[skill].total += stat.total;
      }
    }

    const skills = Object.entries(skillTotals).map(([skill, stat]) => ({
      skill,
      correct: stat.correct,
      total: stat.total,
      percent:
        stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0,
    }));

    const weeklyTrend = attempts.slice(-7).map((a, i) => ({
      label: `#${i + 1} ${a.kind.replace("_", " ")}`,
      score: a.scorePercent ?? 0,
      date: a.submittedAt!.slice(5, 10),
    }));

    const completedLessons = db.lessonProgress.filter(
      (p) => p.userId === userId && p.completed
    ).length;

    return {
      user,
      skills,
      weeklyTrend,
      attempts: [...attempts].reverse(),
      completedLessons,
      totalLessons: db.lessons.length,
      reviewQueueCount: db.reviewItems.filter((r) => r.userId === userId).length,
    };
  },

  // --- ADMIN (F11) ---
  async getAdminOverview() {
    const db = ensureStore();
    const students = db.users.filter((u) => u.role === "student");

    const studentSummaries = students.map((student) => {
      const inactiveDays = daysSince(student.lastActiveAt);
      const failedChapterExams = db.examAttempts.filter(
        (a) =>
          a.userId === student.id &&
          a.kind === "chapter_exam" &&
          a.submittedAt &&
          a.passed === false
      ).length;
      const completedLessons = db.lessonProgress.filter(
        (p) => p.userId === student.id && p.completed
      ).length;

      const reasons: string[] = [];
      if (inactiveDays >= 3) reasons.push(`Tidak aktif ${inactiveDays} hari`);
      if (failedChapterExams >= 2)
        reasons.push(`Gagal ujian bab ${failedChapterExams}x`);

      return {
        ...student,
        cohortName:
          db.cohorts.find((c) => c.id === student.cohortId)?.name || "-",
        inactiveDays,
        failedChapterExams,
        completedLessons,
        isLagging: reasons.length > 0,
        laggingReasons: reasons,
      };
    });

    return {
      stats: {
        totalStudents: students.length,
        laggingStudents: studentSummaries.filter((s) => s.isLagging).length,
        totalChapters: db.chapters.length,
        totalLessons: db.lessons.length,
        totalQuestions: db.questions.length,
        activeCohorts: db.cohorts.filter((c) => c.isActive).length,
      },
      students: studentSummaries,
      cohorts: db.cohorts,
      levels: db.levels,
      chapters: db.chapters,
      lessons: db.lessons,
      questions: db.questions,
      announcements: [...db.announcements].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
      feedbacks: [...(db.feedbacks || [])].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    };
  },

  async createChapter(input: {
    levelId: string;
    title: string;
    summary: string;
  }): Promise<Chapter> {
    const db = ensureStore();
    const existing = db.chapters.filter((c) => c.levelId === input.levelId);
    const chapter: Chapter = {
      id: `ch-${crypto.randomUUID().slice(0, 6)}`,
      levelId: input.levelId,
      title: input.title.trim(),
      summary: input.summary.trim(),
      orderIndex: existing.length + 1,
    };
    db.chapters.push(chapter);
    saveStore(db);
    return chapter;
  },

  async createLesson(input: {
    chapterId: string;
    title: string;
    summary: string;
    bunnyVideoId?: string;
    videoDurationSec?: number;
  }): Promise<Lesson> {
    const db = ensureStore();
    const existing = db.lessons.filter((l) => l.chapterId === input.chapterId);
    const lesson: Lesson = {
      id: `les-${crypto.randomUUID().slice(0, 6)}`,
      chapterId: input.chapterId,
      title: input.title.trim(),
      summary: input.summary.trim(),
      orderIndex: existing.length + 1,
      bunnyVideoId: input.bunnyVideoId?.trim() || null,
      videoDurationSec: input.videoDurationSec || 600,
      vocabJson: [],
      grammarJson: [],
    };
    db.lessons.push(lesson);
    saveStore(db);
    return lesson;
  },

  async updateChapter(
    id: string,
    input: { title: string; summary: string }
  ): Promise<Chapter | null> {
    const db = ensureStore();
    const ch = db.chapters.find((c) => c.id === id);
    if (!ch) return null;
    ch.title = input.title.trim();
    ch.summary = input.summary.trim();
    saveStore(db);
    return ch;
  },

  async deleteChapter(id: string): Promise<void> {
    const db = ensureStore();
    db.chapters = db.chapters.filter((c) => c.id !== id);
    db.lessons = db.lessons.filter((l) => l.chapterId !== id);
    saveStore(db);
  },

  async updateLesson(
    id: string,
    input: {
      title: string;
      summary: string;
      bunnyVideoId?: string | null;
      videoDurationSec?: number;
    }
  ): Promise<Lesson | null> {
    const db = ensureStore();
    const les = db.lessons.find((l) => l.id === id);
    if (!les) return null;
    les.title = input.title.trim();
    les.summary = input.summary.trim();
    les.bunnyVideoId = input.bunnyVideoId?.trim() || null;
    if (input.videoDurationSec && input.videoDurationSec > 0) {
      les.videoDurationSec = input.videoDurationSec;
    }
    saveStore(db);
    return les;
  },

  async deleteLesson(id: string): Promise<void> {
    const db = ensureStore();
    db.lessons = db.lessons.filter((l) => l.id !== id);
    saveStore(db);
  },

  async addLessonVocab(
    lessonId: string,
    input: {
      japanese: string;
      reading: string;
      romaji: string;
      meaning: string;
      audioUrl?: string;
    }
  ) {
    const db = ensureStore();
    const les = db.lessons.find((l) => l.id === lessonId);
    if (!les) return null;
    const item = {
      id: `v-${crypto.randomUUID().slice(0, 6)}`,
      japanese: input.japanese.trim(),
      reading: input.reading.trim() || input.japanese.trim(),
      romaji: input.romaji.trim(),
      meaning: input.meaning.trim(),
      audioUrl: input.audioUrl?.trim() || undefined,
    };
    les.vocabJson.push(item);
    saveStore(db);
    return item;
  },

  async deleteLessonVocab(lessonId: string, vocabId: string): Promise<void> {
    const db = ensureStore();
    const les = db.lessons.find((l) => l.id === lessonId);
    if (!les) return;
    les.vocabJson = les.vocabJson.filter((v) => v.id !== vocabId);
    saveStore(db);
  },

  async addLessonGrammar(
    lessonId: string,
    input: {
      pattern: string;
      meaning: string;
      explanation: string;
      exampleJp?: string;
      exampleId?: string;
    }
  ) {
    const db = ensureStore();
    const les = db.lessons.find((l) => l.id === lessonId);
    if (!les) return null;
    const item = {
      id: `g-${crypto.randomUUID().slice(0, 6)}`,
      pattern: input.pattern.trim(),
      meaning: input.meaning.trim(),
      explanation: input.explanation.trim(),
      examples:
        input.exampleJp?.trim()
          ? [
              {
                jp: input.exampleJp.trim(),
                reading: input.exampleJp.trim(),
                id: input.exampleId?.trim() || "",
              },
            ]
          : [],
    };
    les.grammarJson.push(item);
    saveStore(db);
    return item;
  },

  async deleteLessonGrammar(lessonId: string, grammarId: string): Promise<void> {
    const db = ensureStore();
    const les = db.lessons.find((l) => l.id === lessonId);
    if (!les) return;
    les.grammarJson = les.grammarJson.filter((g) => g.id !== grammarId);
    saveStore(db);
  },

  async createQuestion(input: Omit<Question, "id">): Promise<Question> {
    const db = ensureStore();
    const q: Question = {
      ...input,
      id: `q-${crypto.randomUUID().slice(0, 6)}`,
    };
    db.questions.push(q);
    saveStore(db);
    return q;
  },

  async deleteQuestion(id: string): Promise<void> {
    const db = ensureStore();
    db.questions = db.questions.filter((q) => q.id !== id);
    saveStore(db);
  },

  async updateQuestionAudioUrl(
    questionId: string,
    audioUrl: string
  ): Promise<boolean> {
    const db = ensureStore();
    const q = db.questions.find((item) => item.id === questionId);
    if (!q) return false;
    q.audioUrl = audioUrl;
    saveStore(db);
    return true;
  },

  async updateLessonVocabAudioUrl(
    lessonId: string,
    vocabId: string,
    audioUrl: string
  ): Promise<boolean> {
    const db = ensureStore();
    const lesson = db.lessons.find((l) => l.id === lessonId);
    if (!lesson) return false;
    const vocab = lesson.vocabJson.find((v) => v.id === vocabId);
    if (!vocab) return false;
    vocab.audioUrl = audioUrl;
    saveStore(db);
    return true;
  },

  async getMissingAudioItems() {
    const db = ensureStore();
    const missingQuestions = db.questions
      .filter(
        (q) =>
          q.type === "choukai" &&
          (!q.audioUrl || q.audioUrl.trim().length === 0) &&
          Boolean(q.payloadJson.audioText)
      )
      .map((q) => ({
        targetType: "question" as const,
        id: `q:${q.id}`,
        questionId: q.id,
        label: `[${q.examScope}] ${q.payloadJson.prompt.slice(0, 60)}`,
        text: q.payloadJson.audioText!,
      }));

    const missingVocabs: Array<{
      targetType: "vocab";
      id: string;
      lessonId: string;
      vocabId: string;
      label: string;
      text: string;
    }> = [];

    for (const lesson of db.lessons) {
      for (const v of lesson.vocabJson) {
        if (!v.audioUrl || v.audioUrl.trim().length === 0) {
          missingVocabs.push({
            targetType: "vocab",
            id: `v:${lesson.id}:${v.id}`,
            lessonId: lesson.id,
            vocabId: v.id,
            label: `${v.japanese} (${v.meaning}) · ${lesson.title}`,
            text: v.reading || v.japanese,
          });
        }
      }
    }

    return {
      missingQuestions,
      missingVocabs,
      totalMissing: missingQuestions.length + missingVocabs.length,
    };
  },

  async createCohort(input: {
    name: string;
    targetLevel: string;
    startDate: string;
  }): Promise<Cohort> {
    const db = ensureStore();
    const cohort: Cohort = {
      id: `cohort-${crypto.randomUUID().slice(0, 6)}`,
      name: input.name.trim(),
      targetLevel: input.targetLevel,
      startDate: input.startDate || new Date().toISOString(),
      isActive: true,
    };
    db.cohorts.push(cohort);
    saveStore(db);
    return cohort;
  },

  async createAnnouncement(input: {
    title: string;
    body: string;
    cohortId?: string | null;
    createdBy: string;
  }): Promise<Announcement> {
    const db = ensureStore();
    const ann: Announcement = {
      id: `ann-${crypto.randomUUID().slice(0, 6)}`,
      title: input.title.trim(),
      body: input.body.trim(),
      cohortId: input.cohortId || null,
      createdBy: input.createdBy,
      createdAt: new Date().toISOString(),
    };
    db.announcements.push(ann);
    saveStore(db);
    return ann;
  },

  async createFeedback(input: {
    userId: string | null;
    userName: string;
    userEmail: string;
    category: FeedbackCategory;
    message: string;
  }): Promise<FeedbackItem> {
    const db = ensureStore();
    if (!db.feedbacks) db.feedbacks = [];
    const item: FeedbackItem = {
      id: `fb-${crypto.randomUUID().slice(0, 8)}`,
      userId: input.userId,
      userName: input.userName,
      userEmail: input.userEmail,
      category: input.category,
      message: input.message.trim(),
      createdAt: new Date().toISOString(),
    };
    db.feedbacks.push(item);
    saveStore(db);
    return item;
  },
};
