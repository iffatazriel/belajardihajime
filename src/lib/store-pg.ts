import crypto from "crypto";
import { and, asc, desc, eq, gt, inArray, isNotNull, isNull, lte, or } from "drizzle-orm";
import { db } from "@/db";
import {
  announcements,
  chapters,
  cohorts,
  examAttempts,
  feedbacks,
  lessonProgress,
  lessons,
  levels,
  passwordResetTokens,
  questions,
  reviewItems,
  users,
} from "@/db/schema";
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

function requireDb() {
  if (!db) {
    throw new Error("PostgreSQL belum terkonfigurasi (DATABASE_URL kosong).");
  }
  return db;
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function toIso(d: Date | string): string {
  return d instanceof Date ? d.toISOString() : d;
}

function toIsoNullable(d: Date | string | null | undefined): string | null {
  if (!d) return null;
  return d instanceof Date ? d.toISOString() : d;
}

function mapCohort(row: typeof cohorts.$inferSelect): Cohort {
  return {
    id: row.id,
    name: row.name,
    startDate: toIso(row.startDate),
    targetLevel: row.targetLevel,
    isActive: row.isActive,
  };
}

function mapUser(row: typeof users.$inferSelect): UserRecord {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.passwordHash,
    role: row.role,
    cohortId: row.cohortId,
    currentLevelId: row.currentLevelId || "level-0",
    placementDone: row.placementDone,
    dailyTargetMinutes: row.dailyTargetMinutes,
    streakCount: row.streakCount,
    lastActiveAt: toIso(row.lastActiveAt),
    lastReviewDate: row.lastReviewDate,
    lastQuizDate: row.lastQuizDate,
    createdAt: toIso(row.createdAt),
  };
}

function mapLessonProgress(row: typeof lessonProgress.$inferSelect): LessonProgress {
  return {
    id: row.id,
    userId: row.userId,
    lessonId: row.lessonId,
    lastWatchedSec: row.lastWatchedSec,
    completed: row.completed,
    bestQuizScore: row.bestQuizScore,
    updatedAt: toIso(row.updatedAt),
  };
}

function mapAttempt(row: typeof examAttempts.$inferSelect): ExamAttempt {
  return {
    id: row.id,
    userId: row.userId,
    kind: row.kind,
    refId: row.refId,
    questionOrderJson: row.questionOrderJson,
    answersJson: row.answersJson,
    audioPlayedJson: row.audioPlayedJson,
    startedAt: toIso(row.startedAt),
    expiresAt: toIso(row.expiresAt),
    submittedAt: toIsoNullable(row.submittedAt),
    scorePercent: row.scorePercent,
    jlptScore: row.jlptScore,
    passed: row.passed,
    skillBreakdownJson: row.skillBreakdownJson ?? null,
  };
}

function mapReviewItem(row: typeof reviewItems.$inferSelect): ReviewItem {
  return {
    id: row.id,
    userId: row.userId,
    questionId: row.questionId,
    stage: row.stage,
    nextReviewAt: toIso(row.nextReviewAt),
    lastReviewedAt: toIsoNullable(row.lastReviewedAt),
    wrongCount: row.wrongCount,
  };
}

function mapAnnouncement(row: typeof announcements.$inferSelect): Announcement {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    cohortId: row.cohortId,
    createdBy: row.createdBy,
    createdAt: toIso(row.createdAt),
  };
}

function mapFeedback(row: typeof feedbacks.$inferSelect): FeedbackItem {
  return {
    id: row.id,
    userId: row.userId,
    userName: row.userName,
    userEmail: row.userEmail,
    category: (row.category as FeedbackCategory) || "saran",
    message: row.message,
    createdAt: toIso(row.createdAt),
  };
}

async function computeAndPersistStreak(
  userId: string,
  updates: { lastReviewDate?: string; lastQuizDate?: string }
) {
  const conn = requireDb();
  const [row] = await conn.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!row) return;

  const today = todayStr();
  const nextReview = updates.lastReviewDate ?? row.lastReviewDate;
  const nextQuiz = updates.lastQuizDate ?? row.lastQuizDate;
  let nextStreak = row.streakCount;

  if (nextReview === today && nextQuiz === today) {
    const prevActiveDay = toIso(row.lastActiveAt).slice(0, 10);
    if (prevActiveDay !== today || row.streakCount === 0) {
      nextStreak += 1;
    }
  }

  await conn
    .update(users)
    .set({
      lastReviewDate: nextReview,
      lastQuizDate: nextQuiz,
      streakCount: nextStreak,
      lastActiveAt: new Date(),
    })
    .where(eq(users.id, userId));
}

export const pgStore = {
  // --- USERS ---
  async findUserByEmail(email: string): Promise<UserRecord | undefined> {
    const conn = requireDb();
    const [row] = await conn
      .select()
      .from(users)
      .where(eq(users.email, email.trim().toLowerCase()))
      .limit(1);
    return row ? mapUser(row) : undefined;
  },

  async findUserById(id: string): Promise<UserRecord | undefined> {
    const conn = requireDb();
    const [row] = await conn
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);
    return row ? mapUser(row) : undefined;
  },

  async createUser(input: {
    name: string;
    email: string;
    passwordHash: string;
    role?: "student" | "admin";
    cohortId?: string | null;
  }): Promise<UserRecord> {
    const conn = requireDb();
    let cohortId = input.cohortId ?? null;
    if (cohortId === null && (input.role || "student") === "student") {
      const [firstCohort] = await conn
        .select({ id: cohorts.id })
        .from(cohorts)
        .where(eq(cohorts.isActive, true))
        .orderBy(asc(cohorts.createdAt))
        .limit(1);
      cohortId = firstCohort?.id ?? null;
    }

    const now = new Date();
    const [inserted] = await conn
      .insert(users)
      .values({
        id: `user-${crypto.randomUUID().slice(0, 8)}`,
        name: input.name.trim(),
        email: input.email.trim().toLowerCase(),
        passwordHash: input.passwordHash,
        role: input.role || "student",
        cohortId,
        currentLevelId: "level-0",
        placementDone: false,
        dailyTargetMinutes: 60,
        streakCount: 0,
        lastActiveAt: now,
        lastReviewDate: null,
        lastQuizDate: null,
        createdAt: now,
      })
      .returning();

    return mapUser(inserted);
  },

  async findOrCreateGoogleUser(input: {
    email: string;
    name: string;
  }): Promise<UserRecord> {
    const conn = requireDb();
    const normEmail = input.email.trim().toLowerCase();
    const [existing] = await conn
      .select()
      .from(users)
      .where(eq(users.email, normEmail))
      .limit(1);

    if (existing) {
      const [updated] = await conn
        .update(users)
        .set({ lastActiveAt: new Date() })
        .where(eq(users.id, existing.id))
        .returning();
      return mapUser(updated);
    }

    return pgStore.createUser({
      name: input.name.trim() || normEmail.split("@")[0],
      email: normEmail,
      passwordHash: `oauth-google:${crypto.randomBytes(24).toString("hex")}`,
      role: "student",
    });
  },

  async createPasswordResetToken(
    email: string
  ): Promise<{ token: string; user: UserRecord } | null> {
    const conn = requireDb();
    const [userRow] = await conn
      .select()
      .from(users)
      .where(eq(users.email, email.trim().toLowerCase()))
      .limit(1);
    if (!userRow) return null;

    const rawToken = crypto.randomBytes(24).toString("hex");
    const tokenHash = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");
    const now = new Date();

    await conn.insert(passwordResetTokens).values({
      id: `prt-${crypto.randomUUID().slice(0, 8)}`,
      userId: userRow.id,
      tokenHash,
      expiresAt: new Date(now.getTime() + 60 * 60 * 1000),
      usedAt: null,
      createdAt: now,
    });

    return { token: rawToken, user: mapUser(userRow) };
  },

  async resetPasswordWithToken(
    rawToken: string,
    newPasswordHash: string
  ): Promise<boolean> {
    const conn = requireDb();
    const tokenHash = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");
    const now = new Date();

    const [record] = await conn
      .select()
      .from(passwordResetTokens)
      .where(
        and(
          eq(passwordResetTokens.tokenHash, tokenHash),
          isNull(passwordResetTokens.usedAt),
          gt(passwordResetTokens.expiresAt, now)
        )
      )
      .limit(1);

    if (!record) return false;

    await conn
      .update(users)
      .set({ passwordHash: newPasswordHash })
      .where(eq(users.id, record.userId));

    await conn
      .update(passwordResetTokens)
      .set({ usedAt: now })
      .where(eq(passwordResetTokens.id, record.id));

    return true;
  },

  async completePlacement(
    userId: string,
    targetLevelId: string,
    dailyTargetMinutes: number
  ): Promise<UserRecord | null> {
    const conn = requireDb();
    const [updated] = await conn
      .update(users)
      .set({
        currentLevelId: targetLevelId,
        placementDone: true,
        dailyTargetMinutes,
        lastActiveAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();

    return updated ? mapUser(updated) : null;
  },

  // --- CURRICULUM & QUESTIONS ---
  async getCurriculum(): Promise<{
    levels: Level[];
    chapters: Chapter[];
    lessons: Lesson[];
  }> {
    const conn = requireDb();
    const [lvRows, chRows, lesRows] = await Promise.all([
      conn.select().from(levels).orderBy(asc(levels.orderIndex)),
      conn.select().from(chapters).orderBy(asc(chapters.orderIndex)),
      conn.select().from(lessons).orderBy(asc(lessons.orderIndex)),
    ]);
    return { levels: lvRows, chapters: chRows, lessons: lesRows };
  },

  async getChapterById(id: string): Promise<Chapter | null> {
    const conn = requireDb();
    const [row] = await conn
      .select()
      .from(chapters)
      .where(eq(chapters.id, id))
      .limit(1);
    return row ?? null;
  },

  async getLevelById(id: string): Promise<Level | null> {
    const conn = requireDb();
    const [row] = await conn
      .select()
      .from(levels)
      .where(eq(levels.id, id))
      .limit(1);
    return row ?? null;
  },

  async getExamCooldownStatus(
    userId: string,
    kind: ExamKind,
    refId: string
  ): Promise<ExamCooldownInfo> {
    const conn = requireDb();
    const [latest] = await conn
      .select()
      .from(examAttempts)
      .where(
        and(
          eq(examAttempts.userId, userId),
          eq(examAttempts.kind, kind),
          eq(examAttempts.refId, refId),
          isNotNull(examAttempts.submittedAt)
        )
      )
      .orderBy(desc(examAttempts.submittedAt))
      .limit(1);

    return evaluateExamCooldown(kind, latest ? mapAttempt(latest) : null);
  },

  async getPlacementQuestions(): Promise<Question[]> {
    const conn = requireDb();
    return conn
      .select()
      .from(questions)
      .where(eq(questions.examScope, "placement"));
  },

  async getQuestionById(id: string): Promise<Question | null> {
    const conn = requireDb();
    const [row] = await conn
      .select()
      .from(questions)
      .where(eq(questions.id, id))
      .limit(1);
    return row ?? null;
  },

  async getUserTryoutHistory(userId: string): Promise<ExamAttempt[]> {
    const conn = requireDb();
    const rows = await conn
      .select()
      .from(examAttempts)
      .where(
        and(
          eq(examAttempts.userId, userId),
          eq(examAttempts.kind, "tryout_n5"),
          isNotNull(examAttempts.submittedAt)
        )
      )
      .orderBy(desc(examAttempts.submittedAt));
    return rows.map(mapAttempt);
  },

  async getLessonDetail(lessonId: string, userId: string) {
    const conn = requireDb();
    const [lesson] = await conn
      .select()
      .from(lessons)
      .where(eq(lessons.id, lessonId))
      .limit(1);
    if (!lesson) return null;

    const [chapterRows, progRows, qRows, chapterLessons] = await Promise.all([
      conn.select().from(chapters).where(eq(chapters.id, lesson.chapterId)).limit(1),
      conn
        .select()
        .from(lessonProgress)
        .where(
          and(
            eq(lessonProgress.userId, userId),
            eq(lessonProgress.lessonId, lessonId)
          )
        )
        .limit(1),
      conn.select().from(questions).where(eq(questions.lessonId, lessonId)),
      conn
        .select()
        .from(lessons)
        .where(eq(lessons.chapterId, lesson.chapterId))
        .orderBy(asc(lessons.orderIndex)),
    ]);

    const chapter = chapterRows[0] ?? null;
    const level = chapter
      ? (
          await conn
            .select()
            .from(levels)
            .where(eq(levels.id, chapter.levelId))
            .limit(1)
        )[0] ?? null
      : null;

    const idx = chapterLessons.findIndex((l) => l.id === lessonId);
    const nextLesson = idx >= 0 ? chapterLessons[idx + 1] ?? null : null;

    return {
      lesson,
      chapter,
      level,
      progress: progRows[0] ? mapLessonProgress(progRows[0]) : null,
      questions: qRows,
      nextLesson,
    };
  },

  async saveVideoProgress(
    userId: string,
    lessonId: string,
    lastWatchedSec: number
  ): Promise<LessonProgress> {
    const conn = requireDb();
    const safeSec = Math.max(0, Math.floor(lastWatchedSec));
    const now = new Date();

    const [saved] = await conn
      .insert(lessonProgress)
      .values({
        id: `lp-${crypto.randomUUID().slice(0, 8)}`,
        userId,
        lessonId,
        lastWatchedSec: safeSec,
        completed: false,
        bestQuizScore: 0,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [lessonProgress.userId, lessonProgress.lessonId],
        set: {
          lastWatchedSec: safeSec,
          updatedAt: now,
        },
      })
      .returning();

    await conn
      .update(users)
      .set({ lastActiveAt: now })
      .where(eq(users.id, userId));

    return mapLessonProgress(saved);
  },

  // --- SHELL SUMMARY (Ultra-lightweight for StudentLayout) ---
  async getStudentShellSummary(userId: string) {
    const conn = requireDb();
    const now = new Date();
    const [userRows, dueRows, completedRows, lessonRows] = await Promise.all([
      conn
        .select({ streakCount: users.streakCount })
        .from(users)
        .where(eq(users.id, userId))
        .limit(1),
      conn
        .select({ id: reviewItems.id })
        .from(reviewItems)
        .where(
          and(
            eq(reviewItems.userId, userId),
            lte(reviewItems.nextReviewAt, now)
          )
        ),
      conn
        .select({ id: lessonProgress.id })
        .from(lessonProgress)
        .where(
          and(
            eq(lessonProgress.userId, userId),
            eq(lessonProgress.completed, true)
          )
        ),
      conn.select({ id: lessons.id }).from(lessons),
    ]);

    const totalLessons = lessonRows.length;
    const overallPercent =
      totalLessons > 0
        ? Math.round((completedRows.length / totalLessons) * 100)
        : 0;

    return {
      streakCount: userRows[0]?.streakCount ?? 0,
      dueReviewCount: dueRows.length,
      overallPercent,
    };
  },

  // --- DASHBOARD ---
  async getStudentDashboard(userId: string) {
    const conn = requireDb();
    const [userRow] = await conn
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    if (!userRow) return null;

    const user = mapUser(userRow);
    const now = new Date();

    const [levelRows, chapterRows, lessonRows] = await Promise.all([
      conn.select().from(levels).orderBy(asc(levels.orderIndex)),
      conn.select().from(chapters).orderBy(asc(chapters.orderIndex)),
      conn.select().from(lessons).orderBy(asc(lessons.orderIndex)),
    ]);

    const [progRows, dueReviewRows, annRows] = await Promise.all([
      conn
        .select()
        .from(lessonProgress)
        .where(eq(lessonProgress.userId, userId)),
      conn
        .select({ id: reviewItems.id })
        .from(reviewItems)
        .where(
          and(
            eq(reviewItems.userId, userId),
            lte(reviewItems.nextReviewAt, now)
          )
        ),
      conn
        .select()
        .from(announcements)
        .where(
          user.cohortId
            ? or(
                isNull(announcements.cohortId),
                eq(announcements.cohortId, user.cohortId)
              )
            : isNull(announcements.cohortId)
        )
        .orderBy(desc(announcements.createdAt)),
    ]);

    const [attemptRows, cohortRows] = await Promise.all([
      conn
        .select()
        .from(examAttempts)
        .where(
          and(
            eq(examAttempts.userId, userId),
            isNotNull(examAttempts.submittedAt)
          )
        )
        .orderBy(desc(examAttempts.submittedAt))
        .limit(5),
      user.cohortId
        ? conn
            .select()
            .from(cohorts)
            .where(eq(cohorts.id, user.cohortId))
            .limit(1)
        : Promise.resolve([]),
    ]);

    const progressList = progRows.map(mapLessonProgress);
    const completedIds = new Set(
      progressList.filter((p) => p.completed).map((p) => p.lessonId)
    );

    const currentChapters = chapterRows.filter(
      (c) => c.levelId === user.currentLevelId
    );
    const currentLessons = currentChapters.flatMap((c) =>
      lessonRows.filter((l) => l.chapterId === c.id)
    );

    const nextLesson =
      currentLessons.find((l) => !completedIds.has(l.id)) ||
      currentLessons[currentLessons.length - 1] ||
      lessonRows[0] ||
      null;

    return {
      user,
      levels: levelRows,
      chapters: chapterRows,
      lessons: lessonRows,
      progressList,
      dueReviewCount: dueReviewRows.length,
      nextLesson,
      announcements: annRows.map(mapAnnouncement),
      recentAttempts: attemptRows.map(mapAttempt),
      cohort: cohortRows[0] ? mapCohort(cohortRows[0]) : null,
    };
  },

  // --- REVIEWS (F07) ---
  async getDueReviews(userId: string) {
    const conn = requireDb();
    const now = new Date();

    const [dueRows, upcomingRows] = await Promise.all([
      conn
        .select({
          item: reviewItems,
          question: questions,
        })
        .from(reviewItems)
        .innerJoin(questions, eq(reviewItems.questionId, questions.id))
        .where(
          and(
            eq(reviewItems.userId, userId),
            lte(reviewItems.nextReviewAt, now)
          )
        )
        .orderBy(asc(reviewItems.nextReviewAt)),
      conn
        .select({ id: reviewItems.id })
        .from(reviewItems)
        .where(
          and(eq(reviewItems.userId, userId), gt(reviewItems.nextReviewAt, now))
        ),
    ]);

    return {
      items: dueRows.map((r) => ({
        item: mapReviewItem(r.item),
        question: r.question,
      })),
      upcomingCount: upcomingRows.length,
    };
  },

  async submitReviewAnswer(
    userId: string,
    reviewItemId: string,
    isCorrect: boolean
  ): Promise<ReviewItem | null> {
    const conn = requireDb();
    const [existing] = await conn
      .select()
      .from(reviewItems)
      .where(
        and(eq(reviewItems.id, reviewItemId), eq(reviewItems.userId, userId))
      )
      .limit(1);
    if (!existing) return null;

    const nextStage = isCorrect
      ? Math.min(existing.stage + 1, REVIEW_INTERVAL_DAYS.length - 1)
      : 0;
    const days = REVIEW_INTERVAL_DAYS[nextStage];
    const now = new Date();
    const nextReviewAt = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

    const [updated] = await conn
      .update(reviewItems)
      .set({
        stage: nextStage,
        wrongCount: isCorrect ? existing.wrongCount : existing.wrongCount + 1,
        nextReviewAt,
        lastReviewedAt: now,
      })
      .where(eq(reviewItems.id, existing.id))
      .returning();

    await computeAndPersistStreak(userId, { lastReviewDate: todayStr() });
    return mapReviewItem(updated);
  },

  // --- EXAMS & QUIZZES (F06, F08, F09) ---
  async startExamAttempt(userId: string, kind: ExamKind, refId: string) {
    const conn = requireDb();

    let pool: Question[] = [];
    if (kind === "daily_quiz") {
      pool = await conn
        .select()
        .from(questions)
        .where(eq(questions.lessonId, refId));
    } else if (kind === "chapter_exam") {
      pool = await conn
        .select()
        .from(questions)
        .where(
          and(
            eq(questions.chapterId, refId),
            or(
              eq(questions.examScope, "chapter_exam"),
              eq(questions.examScope, "daily_quiz")
            )
          )
        );
    } else if (kind === "tryout_n5") {
      pool = await conn
        .select()
        .from(questions)
        .where(eq(questions.examScope, "tryout_n5"));
    } else if (kind === "placement") {
      pool = await conn
        .select()
        .from(questions)
        .where(eq(questions.examScope, "placement"));
    } else {
      pool = await conn
        .select()
        .from(questions)
        .where(eq(questions.levelId, refId));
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
    const expiresAt = new Date(now.getTime() + durationMin * 60 * 1000);

    const [inserted] = await conn
      .insert(examAttempts)
      .values({
        id: `att-${crypto.randomUUID().slice(0, 8)}`,
        userId,
        kind,
        refId,
        questionOrderJson: shuffled.map((q) => q.id),
        answersJson: {},
        audioPlayedJson: [],
        startedAt: now,
        expiresAt,
        submittedAt: null,
        scorePercent: null,
        jlptScore: null,
        passed: null,
        skillBreakdownJson: null,
      })
      .returning();

    return { attempt: mapAttempt(inserted), questions: shuffled };
  },

  async saveAttemptState(
    userId: string,
    attemptId: string,
    answers: Record<string, string>,
    audioPlayed?: string[]
  ): Promise<ExamAttempt | null> {
    const conn = requireDb();
    const [existing] = await conn
      .select()
      .from(examAttempts)
      .where(
        and(eq(examAttempts.id, attemptId), eq(examAttempts.userId, userId))
      )
      .limit(1);
    if (!existing || existing.submittedAt) return null;

    const mergedAnswers = { ...existing.answersJson, ...answers };
    const mergedAudio = audioPlayed
      ? Array.from(new Set([...existing.audioPlayedJson, ...audioPlayed]))
      : existing.audioPlayedJson;

    const [updated] = await conn
      .update(examAttempts)
      .set({
        answersJson: mergedAnswers,
        audioPlayedJson: mergedAudio,
      })
      .where(eq(examAttempts.id, existing.id))
      .returning();

    return mapAttempt(updated);
  },

  async submitExamAttempt(
    userId: string,
    attemptId: string,
    answers: Record<string, string>
  ) {
    const conn = requireDb();
    const [existing] = await conn
      .select()
      .from(examAttempts)
      .where(
        and(eq(examAttempts.id, attemptId), eq(examAttempts.userId, userId))
      )
      .limit(1);
    if (!existing) return null;

    const qIds = existing.questionOrderJson;
    const fetchedQuestions = qIds.length
      ? await conn.select().from(questions).where(inArray(questions.id, qIds))
      : [];
    const qMap = new Map(fetchedQuestions.map((q) => [q.id, q]));
    const orderedQuestions: Question[] = qIds
      .map((id) => qMap.get(id))
      .filter((q): q is NonNullable<typeof q> => Boolean(q));

    const mergedAnswers = { ...existing.answersJson, ...answers };
    const graded = gradeQuestions(orderedQuestions, mergedAnswers);

    const evaluation = evaluateExamPass({
      kind: existing.kind,
      refId: existing.refId,
      scorePercent: graded.scorePercent,
      jlptScore: graded.jlptScore,
      skillBreakdown: graded.skillBreakdown,
    });
    const { passed, passThreshold, failedSections, weakSkills, nextLevelId } =
      evaluation;

    const now = new Date();

    const [updatedAttempt] = await conn
      .update(examAttempts)
      .set({
        answersJson: mergedAnswers,
        submittedAt: now,
        scorePercent: graded.scorePercent,
        jlptScore: existing.kind === "tryout_n5" ? graded.jlptScore : null,
        passed,
        skillBreakdownJson: graded.skillBreakdown,
      })
      .where(eq(examAttempts.id, existing.id))
      .returning();

    // Enqueue wrong answers into Review Berulang (F07: start at stage 0 = 1 day)
    const nextReviewAt = new Date(
      now.getTime() + REVIEW_INTERVAL_DAYS[0] * 24 * 60 * 60 * 1000
    );
    for (const qId of graded.wrongQuestionIds) {
      const [prevRev] = await conn
        .select()
        .from(reviewItems)
        .where(
          and(eq(reviewItems.userId, userId), eq(reviewItems.questionId, qId))
        )
        .limit(1);

      if (prevRev) {
        await conn
          .update(reviewItems)
          .set({
            stage: 0,
            wrongCount: prevRev.wrongCount + 1,
            nextReviewAt,
          })
          .where(eq(reviewItems.id, prevRev.id));
      } else {
        await conn.insert(reviewItems).values({
          id: `rev-${crypto.randomUUID().slice(0, 8)}`,
          userId,
          questionId: qId,
          stage: 0,
          nextReviewAt,
          lastReviewedAt: null,
          wrongCount: 1,
        });
      }
    }

    // Update lesson progress if daily_quiz
    if (existing.kind === "daily_quiz") {
      const [prevProg] = await conn
        .select()
        .from(lessonProgress)
        .where(
          and(
            eq(lessonProgress.userId, userId),
            eq(lessonProgress.lessonId, existing.refId)
          )
        )
        .limit(1);

      if (!prevProg) {
        await conn.insert(lessonProgress).values({
          id: `lp-${crypto.randomUUID().slice(0, 8)}`,
          userId,
          lessonId: existing.refId,
          lastWatchedSec: 0,
          completed: passed,
          bestQuizScore: graded.scorePercent,
          updatedAt: now,
        });
      } else {
        await conn
          .update(lessonProgress)
          .set({
            bestQuizScore: Math.max(prevProg.bestQuizScore, graded.scorePercent),
            completed: prevProg.completed || passed,
            updatedAt: now,
          })
          .where(eq(lessonProgress.id, prevProg.id));
      }
    }

    let promotedToLevelId: string | null = null;
    if (existing.kind === "level_exam" && passed && nextLevelId) {
      await conn
        .update(users)
        .set({ currentLevelId: nextLevelId, lastActiveAt: now })
        .where(eq(users.id, userId));
      promotedToLevelId = nextLevelId;
    }

    await computeAndPersistStreak(
      userId,
      existing.kind === "daily_quiz" && passed
        ? { lastQuizDate: todayStr() }
        : {}
    );

    return {
      attempt: mapAttempt(updatedAttempt),
      questions: orderedQuestions,
      graded,
      passThreshold,
      failedSections,
      weakSkills,
      promotedToLevelId,
      cooldownHours:
        existing.kind === "chapter_exam"
          ? 24
          : existing.kind === "level_exam"
            ? 24 * 7
            : 0,
    };
  },

  // --- REPORT (F10) ---
  async getStudentReport(userId: string) {
    const conn = requireDb();
    const [userRow] = await conn
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    if (!userRow) return null;

    const [attemptRows, progRows, lessonRows, revRows] = await Promise.all([
      conn
        .select()
        .from(examAttempts)
        .where(
          and(
            eq(examAttempts.userId, userId),
            isNotNull(examAttempts.submittedAt)
          )
        )
        .orderBy(asc(examAttempts.submittedAt)),
      conn
        .select()
        .from(lessonProgress)
        .where(
          and(
            eq(lessonProgress.userId, userId),
            eq(lessonProgress.completed, true)
          )
        ),
      conn.select({ id: lessons.id }).from(lessons),
      conn
        .select({ id: reviewItems.id })
        .from(reviewItems)
        .where(eq(reviewItems.userId, userId)),
    ]);

    const attempts = attemptRows.map(mapAttempt);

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

    return {
      user: mapUser(userRow),
      skills,
      weeklyTrend,
      attempts: [...attempts].reverse(),
      completedLessons: progRows.length,
      totalLessons: lessonRows.length,
      reviewQueueCount: revRows.length,
    };
  },

  // --- ADMIN (F11) ---
  async getAdminOverview() {
    const conn = requireDb();
    const [studentRows, cohortRows, levelRows] = await Promise.all([
      conn.select().from(users).where(eq(users.role, "student")),
      conn.select().from(cohorts).orderBy(desc(cohorts.createdAt)),
      conn.select().from(levels).orderBy(asc(levels.orderIndex)),
    ]);

    const [chapterRows, lessonRows, questionRows] = await Promise.all([
      conn.select().from(chapters).orderBy(asc(chapters.orderIndex)),
      conn.select().from(lessons).orderBy(asc(lessons.orderIndex)),
      conn.select().from(questions),
    ]);

    const [annRows, failedExamRows, completedProgRows] = await Promise.all([
      conn.select().from(announcements).orderBy(desc(announcements.createdAt)),
      conn
        .select({ userId: examAttempts.userId })
        .from(examAttempts)
        .where(
          and(
            eq(examAttempts.kind, "chapter_exam"),
            isNotNull(examAttempts.submittedAt),
            eq(examAttempts.passed, false)
          )
        ),
      conn
        .select({ userId: lessonProgress.userId })
        .from(lessonProgress)
        .where(eq(lessonProgress.completed, true)),
    ]);

    const feedbackRows = await conn
      .select()
      .from(feedbacks)
      .orderBy(desc(feedbacks.createdAt))
      .catch(() => []);

    const mappedCohorts = cohortRows.map(mapCohort);
    const cohortMap = new Map(mappedCohorts.map((c) => [c.id, c.name]));

    const failCountMap = new Map<string, number>();
    for (const r of failedExamRows) {
      failCountMap.set(r.userId, (failCountMap.get(r.userId) ?? 0) + 1);
    }

    const compCountMap = new Map<string, number>();
    for (const r of completedProgRows) {
      compCountMap.set(r.userId, (compCountMap.get(r.userId) ?? 0) + 1);
    }

    const studentSummaries = studentRows.map((row) => {
      const student = mapUser(row);
      const inactiveDays = daysSince(student.lastActiveAt);
      const failedChapterExams = failCountMap.get(student.id) ?? 0;
      const completedLessons = compCountMap.get(student.id) ?? 0;

      const reasons: string[] = [];
      if (inactiveDays >= 3) reasons.push(`Tidak aktif ${inactiveDays} hari`);
      if (failedChapterExams >= 2)
        reasons.push(`Gagal ujian bab ${failedChapterExams}x`);

      return {
        ...student,
        cohortName: (student.cohortId && cohortMap.get(student.cohortId)) || "-",
        inactiveDays,
        failedChapterExams,
        completedLessons,
        isLagging: reasons.length > 0,
        laggingReasons: reasons,
      };
    });

    return {
      stats: {
        totalStudents: studentSummaries.length,
        laggingStudents: studentSummaries.filter((s) => s.isLagging).length,
        totalChapters: chapterRows.length,
        totalLessons: lessonRows.length,
        totalQuestions: questionRows.length,
        activeCohorts: mappedCohorts.filter((c) => c.isActive).length,
      },
      students: studentSummaries,
      cohorts: mappedCohorts,
      levels: levelRows,
      chapters: chapterRows,
      lessons: lessonRows,
      questions: questionRows,
      announcements: annRows.map(mapAnnouncement),
      feedbacks: feedbackRows.map(mapFeedback),
    };
  },

  async createChapter(input: {
    levelId: string;
    title: string;
    summary: string;
  }): Promise<Chapter> {
    const conn = requireDb();
    const existing = await conn
      .select({ id: chapters.id })
      .from(chapters)
      .where(eq(chapters.levelId, input.levelId));

    const [inserted] = await conn
      .insert(chapters)
      .values({
        id: `ch-${crypto.randomUUID().slice(0, 6)}`,
        levelId: input.levelId,
        title: input.title.trim(),
        summary: input.summary.trim(),
        orderIndex: existing.length + 1,
      })
      .returning();

    return inserted;
  },

  async createLesson(input: {
    chapterId: string;
    title: string;
    summary: string;
    bunnyVideoId?: string;
    videoDurationSec?: number;
  }): Promise<Lesson> {
    const conn = requireDb();
    const existing = await conn
      .select({ id: lessons.id })
      .from(lessons)
      .where(eq(lessons.chapterId, input.chapterId));

    const [inserted] = await conn
      .insert(lessons)
      .values({
        id: `les-${crypto.randomUUID().slice(0, 6)}`,
        chapterId: input.chapterId,
        title: input.title.trim(),
        summary: input.summary.trim(),
        orderIndex: existing.length + 1,
        bunnyVideoId: input.bunnyVideoId?.trim() || null,
        videoDurationSec: input.videoDurationSec || 600,
        vocabJson: [],
        grammarJson: [],
      })
      .returning();

    return inserted;
  },

  async updateChapter(
    id: string,
    input: { title: string; summary: string }
  ): Promise<Chapter | null> {
    const conn = requireDb();
    const [updated] = await conn
      .update(chapters)
      .set({
        title: input.title.trim(),
        summary: input.summary.trim(),
      })
      .where(eq(chapters.id, id))
      .returning();
    return updated ?? null;
  },

  async deleteChapter(id: string): Promise<void> {
    const conn = requireDb();
    await conn.delete(chapters).where(eq(chapters.id, id));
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
    const conn = requireDb();
    const [updated] = await conn
      .update(lessons)
      .set({
        title: input.title.trim(),
        summary: input.summary.trim(),
        bunnyVideoId: input.bunnyVideoId?.trim() || null,
        ...(input.videoDurationSec && input.videoDurationSec > 0
          ? { videoDurationSec: input.videoDurationSec }
          : {}),
      })
      .where(eq(lessons.id, id))
      .returning();
    return updated ?? null;
  },

  async deleteLesson(id: string): Promise<void> {
    const conn = requireDb();
    await conn.delete(lessons).where(eq(lessons.id, id));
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
    const conn = requireDb();
    const [les] = await conn
      .select()
      .from(lessons)
      .where(eq(lessons.id, lessonId))
      .limit(1);
    if (!les) return null;

    const item = {
      id: `v-${crypto.randomUUID().slice(0, 6)}`,
      japanese: input.japanese.trim(),
      reading: input.reading.trim() || input.japanese.trim(),
      romaji: input.romaji.trim(),
      meaning: input.meaning.trim(),
      audioUrl: input.audioUrl?.trim() || undefined,
    };

    await conn
      .update(lessons)
      .set({ vocabJson: [...les.vocabJson, item] })
      .where(eq(lessons.id, lessonId));

    return item;
  },

  async deleteLessonVocab(lessonId: string, vocabId: string): Promise<void> {
    const conn = requireDb();
    const [les] = await conn
      .select()
      .from(lessons)
      .where(eq(lessons.id, lessonId))
      .limit(1);
    if (!les) return;

    await conn
      .update(lessons)
      .set({ vocabJson: les.vocabJson.filter((v) => v.id !== vocabId) })
      .where(eq(lessons.id, lessonId));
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
    const conn = requireDb();
    const [les] = await conn
      .select()
      .from(lessons)
      .where(eq(lessons.id, lessonId))
      .limit(1);
    if (!les) return null;

    const item = {
      id: `g-${crypto.randomUUID().slice(0, 6)}`,
      pattern: input.pattern.trim(),
      meaning: input.meaning.trim(),
      explanation: input.explanation.trim(),
      examples: input.exampleJp?.trim()
        ? [
            {
              jp: input.exampleJp.trim(),
              reading: input.exampleJp.trim(),
              id: input.exampleId?.trim() || "",
            },
          ]
        : [],
    };

    await conn
      .update(lessons)
      .set({ grammarJson: [...les.grammarJson, item] })
      .where(eq(lessons.id, lessonId));

    return item;
  },

  async deleteLessonGrammar(lessonId: string, grammarId: string): Promise<void> {
    const conn = requireDb();
    const [les] = await conn
      .select()
      .from(lessons)
      .where(eq(lessons.id, lessonId))
      .limit(1);
    if (!les) return;

    await conn
      .update(lessons)
      .set({ grammarJson: les.grammarJson.filter((g) => g.id !== grammarId) })
      .where(eq(lessons.id, lessonId));
  },

  async createQuestion(input: Omit<Question, "id">): Promise<Question> {
    const conn = requireDb();
    const [inserted] = await conn
      .insert(questions)
      .values({
        ...input,
        id: `q-${crypto.randomUUID().slice(0, 6)}`,
      })
      .returning();

    return inserted;
  },

  async deleteQuestion(id: string): Promise<void> {
    const conn = requireDb();
    await conn.delete(questions).where(eq(questions.id, id));
  },

  async updateQuestionAudioUrl(
    questionId: string,
    audioUrl: string
  ): Promise<boolean> {
    const conn = requireDb();
    const updated = await conn
      .update(questions)
      .set({ audioUrl })
      .where(eq(questions.id, questionId))
      .returning({ id: questions.id });
    return updated.length > 0;
  },

  async updateLessonVocabAudioUrl(
    lessonId: string,
    vocabId: string,
    audioUrl: string
  ): Promise<boolean> {
    const conn = requireDb();
    const [lesson] = await conn
      .select()
      .from(lessons)
      .where(eq(lessons.id, lessonId))
      .limit(1);
    if (!lesson) return false;

    let found = false;
    const nextVocab = lesson.vocabJson.map((v) => {
      if (v.id === vocabId) {
        found = true;
        return { ...v, audioUrl };
      }
      return v;
    });
    if (!found) return false;

    await conn
      .update(lessons)
      .set({ vocabJson: nextVocab })
      .where(eq(lessons.id, lessonId));
    return true;
  },

  async getMissingAudioItems() {
    const conn = requireDb();
    const [qRows, lessonRows] = await Promise.all([
      conn.select().from(questions).where(eq(questions.type, "choukai")),
      conn.select().from(lessons).orderBy(asc(lessons.orderIndex)),
    ]);

    const missingQuestions = qRows
      .filter(
        (q) =>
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

    for (const lesson of lessonRows) {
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
    const conn = requireDb();
    const [inserted] = await conn
      .insert(cohorts)
      .values({
        id: `cohort-${crypto.randomUUID().slice(0, 6)}`,
        name: input.name.trim(),
        targetLevel: input.targetLevel,
        startDate: new Date(input.startDate || Date.now()),
        isActive: true,
      })
      .returning();

    return mapCohort(inserted);
  },

  async createAnnouncement(input: {
    title: string;
    body: string;
    cohortId?: string | null;
    createdBy: string;
  }): Promise<Announcement> {
    const conn = requireDb();
    const [inserted] = await conn
      .insert(announcements)
      .values({
        id: `ann-${crypto.randomUUID().slice(0, 6)}`,
        title: input.title.trim(),
        body: input.body.trim(),
        cohortId: input.cohortId || null,
        createdBy: input.createdBy,
        createdAt: new Date(),
      })
      .returning();

    return mapAnnouncement(inserted);
  },

  async createFeedback(input: {
    userId: string | null;
    userName: string;
    userEmail: string;
    category: FeedbackCategory;
    message: string;
  }): Promise<FeedbackItem> {
    const conn = requireDb();
    const [inserted] = await conn
      .insert(feedbacks)
      .values({
        id: `fb-${crypto.randomUUID().slice(0, 8)}`,
        userId: input.userId,
        userName: input.userName,
        userEmail: input.userEmail,
        category: input.category,
        message: input.message.trim(),
        createdAt: new Date(),
      })
      .returning();

    return mapFeedback(inserted);
  },
};
