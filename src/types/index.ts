export type UserRole = "student" | "admin";
export type QuestionType = "mcq" | "reorder" | "fill_blank" | "choukai";
export type SkillType = "kana" | "vocab" | "grammar" | "reading" | "listening";
export type ExamKind =
  | "placement"
  | "daily_quiz"
  | "chapter_exam"
  | "tryout_n5"
  | "level_exam";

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

export interface QuestionPayload {
  prompt: string;
  promptReading?: string;
  options?: string[];
  tokens?: string[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  audioText?: string;
  section?: "moji_goi" | "bunpou_dokkai" | "choukai";
}

export interface Cohort {
  id: string;
  name: string;
  startDate: string;
  targetLevel: string;
  isActive: boolean;
}

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  cohortId: string | null;
  currentLevelId: string;
  placementDone: boolean;
  dailyTargetMinutes: number;
  streakCount: number;
  lastActiveAt: string;
  lastReviewDate: string | null;
  lastQuizDate: string | null;
  createdAt: string;
}

export interface Level {
  id: string;
  code: string;
  title: string;
  description: string;
  estimatedDuration: string;
  passRequirement: string;
  orderIndex: number;
  isMvp: boolean;
}

export interface Chapter {
  id: string;
  levelId: string;
  title: string;
  summary: string;
  orderIndex: number;
}

export interface Lesson {
  id: string;
  chapterId: string;
  title: string;
  summary: string;
  orderIndex: number;
  bunnyVideoId?: string | null;
  videoDurationSec: number;
  vocabJson: VocabItem[];
  grammarJson: GrammarPoint[];
}

export interface LessonProgress {
  id: string;
  userId: string;
  lessonId: string;
  lastWatchedSec: number;
  completed: boolean;
  bestQuizScore: number;
  updatedAt: string;
}

export interface Question {
  id: string;
  levelId: string | null;
  chapterId: string | null;
  lessonId: string | null;
  examScope: ExamKind;
  type: QuestionType;
  skill: SkillType;
  difficulty: number;
  audioUrl?: string | null;
  payloadJson: QuestionPayload;
  explanation: string;
}

export interface ExamAttempt {
  id: string;
  userId: string;
  kind: ExamKind;
  refId: string;
  questionOrderJson: string[];
  answersJson: Record<string, string>;
  audioPlayedJson: string[];
  startedAt: string;
  expiresAt: string;
  submittedAt: string | null;
  scorePercent: number | null;
  jlptScore: number | null;
  passed: boolean | null;
  skillBreakdownJson: Record<string, { correct: number; total: number }> | null;
}

export interface ReviewItem {
  id: string;
  userId: string;
  questionId: string;
  stage: number; // 0..4 => 1, 3, 7, 14, 30 days
  nextReviewAt: string;
  lastReviewedAt: string | null;
  wrongCount: number;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  cohortId: string | null;
  createdBy: string | null;
  createdAt: string;
}

export interface PasswordResetToken {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: string;
  usedAt: string | null;
  createdAt: string;
}

export type FeedbackCategory = "saran" | "materi" | "bug";

export interface FeedbackItem {
  id: string;
  userId: string | null;
  userName: string;
  userEmail: string;
  category: FeedbackCategory;
  message: string;
  createdAt: string;
}

export const REVIEW_INTERVAL_DAYS = [1, 3, 7, 14, 30] as const;

export const SKILL_LABELS: Record<SkillType, string> = {
  kana: "Kana (Hiragana & Katakana)",
  vocab: "Kosakata (Moji-Goi)",
  grammar: "Tata Bahasa (Bunpou)",
  reading: "Membaca (Dokkai)",
  listening: "Mendengar (Choukai)",
};
