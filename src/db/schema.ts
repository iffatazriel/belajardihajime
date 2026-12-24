import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  pgEnum,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", ["student", "admin"]);
export const questionTypeEnum = pgEnum("question_type", [
  "mcq",
  "reorder",
  "fill_blank",
  "choukai",
]);
export const skillEnum = pgEnum("skill", [
  "kana",
  "vocab",
  "grammar",
  "reading",
  "listening",
]);
export const examKindEnum = pgEnum("exam_kind", [
  "placement",
  "daily_quiz",
  "chapter_exam",
  "tryout_n5",
  "level_exam",
]);

export const cohorts = pgTable("cohorts", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  startDate: timestamp("start_date").notNull(),
  targetLevel: text("target_level").notNull().default("N5"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: userRoleEnum("role").notNull().default("student"),
  cohortId: text("cohort_id").references(() => cohorts.id, {
    onDelete: "set null",
  }),
  currentLevelId: text("current_level_id").default("level-0"),
  placementDone: boolean("placement_done").notNull().default(false),
  dailyTargetMinutes: integer("daily_target_minutes").notNull().default(60),
  streakCount: integer("streak_count").notNull().default(0),
  lastActiveAt: timestamp("last_active_at").defaultNow().notNull(),
  lastReviewDate: text("last_review_date"),
  lastQuizDate: text("last_quiz_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const levels = pgTable("levels", {
  id: text("id").primaryKey(),
  code: text("code").notNull().unique(), // "0", "N5", "N4"
  title: text("title").notNull(),
  description: text("description").notNull(),
  estimatedDuration: text("estimated_duration").notNull(),
  passRequirement: text("pass_requirement").notNull(),
  orderIndex: integer("order_index").notNull(),
  isMvp: boolean("is_mvp").notNull().default(true),
});

export const chapters = pgTable("chapters", {
  id: text("id").primaryKey(),
  levelId: text("level_id")
    .notNull()
    .references(() => levels.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  orderIndex: integer("order_index").notNull(),
});

export interface VocabItem {
  id: string;
  japanese: string;
  reading: string;
  romaji: string;
  meaning: string;
  audioUrl?: string;
}

export interface GrammarPoint {
  id: string;
  pattern: string;
  meaning: string;
  explanation: string;
  examples: { jp: string; reading: string; id: string }[];
}

export const lessons = pgTable("lessons", {
  id: text("id").primaryKey(),
  chapterId: text("chapter_id")
    .notNull()
    .references(() => chapters.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  orderIndex: integer("order_index").notNull(),
  bunnyVideoId: text("bunny_video_id"),
  videoDurationSec: integer("video_duration_sec").notNull().default(720),
  vocabJson: jsonb("vocab_json").$type<VocabItem[]>().notNull().default([]),
  grammarJson: jsonb("grammar_json")
    .$type<GrammarPoint[]>()
    .notNull()
    .default([]),
});

export const lessonProgress = pgTable(
  "lesson_progress",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    lastWatchedSec: integer("last_watched_sec").notNull().default(0),
    completed: boolean("completed").notNull().default(false),
    bestQuizScore: integer("best_quiz_score").notNull().default(0),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("lesson_progress_user_lesson_idx").on(
      table.userId,
      table.lessonId
    ),
  ]
);

export interface QuestionPayload {
  prompt: string;
  promptReading?: string;
  options?: string[]; // mcq
  tokens?: string[]; // reorder
  correctAnswer: string; // mcq option text, space/comma joined reorder, or fill_blank string
  acceptedAnswers?: string[]; // fill_blank alternatives
  audioText?: string; // fallback TTS Japanese text for choukai
  section?: "moji_goi" | "bunpou_dokkai" | "choukai"; // for JLPT try out
}

export const questions = pgTable("questions", {
  id: text("id").primaryKey(),
  levelId: text("level_id").references(() => levels.id, {
    onDelete: "set null",
  }),
  chapterId: text("chapter_id").references(() => chapters.id, {
    onDelete: "set null",
  }),
  lessonId: text("lesson_id").references(() => lessons.id, {
    onDelete: "set null",
  }),
  examScope: examKindEnum("exam_scope").notNull().default("daily_quiz"),
  type: questionTypeEnum("type").notNull(),
  skill: skillEnum("skill").notNull(),
  difficulty: integer("difficulty").notNull().default(1), // 1..3
  audioUrl: text("audio_url"),
  payloadJson: jsonb("payload_json").$type<QuestionPayload>().notNull(),
  explanation: text("explanation").notNull(),
});

export const examAttempts = pgTable("exam_attempts", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  kind: examKindEnum("kind").notNull(),
  refId: text("ref_id").notNull(), // lessonId, chapterId, or "tryout-n5" / "placement"
  questionOrderJson: jsonb("question_order_json").$type<string[]>().notNull(),
  answersJson: jsonb("answers_json")
    .$type<Record<string, string>>()
    .notNull()
    .default({}),
  audioPlayedJson: jsonb("audio_played_json")
    .$type<string[]>()
    .notNull()
    .default([]),
  startedAt: timestamp("started_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  submittedAt: timestamp("submitted_at"),
  scorePercent: integer("score_percent"),
  jlptScore: integer("jlpt_score"), // out of 180 for tryout
  passed: boolean("passed"),
  skillBreakdownJson: jsonb("skill_breakdown_json").$type<
    Record<string, { correct: number; total: number }>
  >(),
});

// Fixed SRS intervals per PRD: 1, 3, 7, 14, 30 days
export const reviewItems = pgTable(
  "review_items",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    questionId: text("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    stage: integer("stage").notNull().default(0), // 0->1d, 1->3d, 2->7d, 3->14d, 4->30d
    nextReviewAt: timestamp("next_review_at").notNull(),
    lastReviewedAt: timestamp("last_reviewed_at"),
    wrongCount: integer("wrong_count").notNull().default(1),
  },
  (table) => [
    uniqueIndex("review_items_user_question_idx").on(
      table.userId,
      table.questionId
    ),
  ]
);

export const announcements = pgTable("announcements", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  cohortId: text("cohort_id").references(() => cohorts.id, {
    onDelete: "set null",
  }),
  createdBy: text("created_by").references(() => users.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  usedAt: timestamp("used_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const feedbacks = pgTable("feedbacks", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  userName: text("user_name").notNull(),
  userEmail: text("user_email").notNull(),
  category: text("category").notNull().default("saran"), // "saran" | "materi" | "bug"
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
