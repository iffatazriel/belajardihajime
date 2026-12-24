import type { Question, SkillType } from "@/types";

export function normalizeAnswer(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[。、.,!?！？]/g, "");
}

export function checkQuestionAnswer(
  question: Question,
  userAnswer: string | undefined
): boolean {
  if (!userAnswer || !userAnswer.trim()) return false;
  const normUser = normalizeAnswer(userAnswer);
  const normCorrect = normalizeAnswer(question.payloadJson.correctAnswer);
  if (normUser === normCorrect) return true;

  if (question.payloadJson.acceptedAnswers?.length) {
    return question.payloadJson.acceptedAnswers.some(
      (acc) => normalizeAnswer(acc) === normUser
    );
  }
  return false;
}

export function gradeQuestions(
  questions: Question[],
  answers: Record<string, string>
) {
  let correctCount = 0;
  const skillBreakdown: Record<SkillType, { correct: number; total: number }> = {
    kana: { correct: 0, total: 0 },
    vocab: { correct: 0, total: 0 },
    grammar: { correct: 0, total: 0 },
    reading: { correct: 0, total: 0 },
    listening: { correct: 0, total: 0 },
  };
  const wrongQuestionIds: string[] = [];

  for (const q of questions) {
    skillBreakdown[q.skill].total += 1;
    const isCorrect = checkQuestionAnswer(q, answers[q.id]);
    if (isCorrect) {
      correctCount += 1;
      skillBreakdown[q.skill].correct += 1;
    } else {
      wrongQuestionIds.push(q.id);
    }
  }

  const total = questions.length;
  const scorePercent = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  // Clean empty skills
  const compactBreakdown: Record<string, { correct: number; total: number }> = {};
  for (const [skill, stat] of Object.entries(skillBreakdown)) {
    if (stat.total > 0) compactBreakdown[skill] = stat;
  }

  return {
    correctCount,
    total,
    scorePercent,
    jlptScore: Math.round((scorePercent / 100) * 180),
    skillBreakdown: compactBreakdown,
    wrongQuestionIds,
  };
}
