import { QuestionType, type Answer, type Question } from "~/generated/graphql";

/**
 * Translation keys for question type labels.
 */
export const QUESTION_TYPE_KEYS: Record<QuestionType, string> = {
  [QuestionType.Mcq]: "quiz.type.mcq",
  [QuestionType.Fill]: "quiz.type.fill",
  [QuestionType.Short]: "quiz.type.short",
};

export type BlogQuiz = {
  /**
   * Stored questions.
   */
  questions: Question[];
  /**
   * Attempts for the questions.
   */
  answers: Answer[];
};

export type QuestionStats = {
  /**
   * Stored question.
   */
  question: Question;
  /**
   * Attempts for the question, newest first.
   */
  attempts: Answer[];
  /**
   * Number of attempts.
   */
  attemptCount: number;
  /**
   * Number of correct attempts.
   */
  correctCount: number;
  /**
   * Correct share of attempts, from 0 to 1.
   */
  accuracy: number;
  /**
   * Most recent attempt, or null.
   */
  latestAttempt: Answer | null;
  /**
   * Whether the latest attempt was correct.
   */
  latestCorrect: boolean | null;
  /**
   * Whether any attempt was correct.
   */
  everCorrect: boolean;
};

export type QuizStats = {
  /**
   * Number of questions.
   */
  questionCount: number;
  /**
   * Number of questions with at least one attempt.
   */
  attemptedCount: number;
  /**
   * Number of questions with no correct attempt.
   */
  neverCorrectCount: number;
  /**
   * Number of questions whose latest attempt was incorrect.
   */
  latestMissCount: number;
  /**
   * Number of attempts.
   */
  attemptCount: number;
  /**
   * Number of correct attempts.
   */
  correctCount: number;
  /**
   * Correct share of attempts, from 0 to 1.
   */
  accuracy: number;
};

export type RetakeMode = "all" | "latest-miss" | "never-correct";

export type RetakeResult = {
  /**
   * Learner's submitted answer.
   */
  myAnswer: string;
  /**
   * Whether the answer was correct.
   */
  correct: boolean;
};

/**
 * Builds per-question attempt statistics.
 *
 * @param quiz - stored questions and attempts
 * @returns statistics for each question
 */
export function buildQuestionStats(quiz: BlogQuiz): QuestionStats[] {
  const answersByQuestion = new Map<string, Answer[]>();
  for (const answer of quiz.answers) {
    const attempts = answersByQuestion.get(answer.questionId);
    if (attempts) {
      attempts.push(answer);
    } else {
      answersByQuestion.set(answer.questionId, [answer]);
    }
  }

  return quiz.questions.map((question) => {
    const attempts = [...(answersByQuestion.get(question.id) ?? [])].sort((a, b) =>
      String(b.createdAt).localeCompare(String(a.createdAt)),
    );
    const correctCount = attempts.filter((attempt) => attempt.correct).length;
    const latestAttempt = attempts[0] ?? null;

    return {
      question,
      attempts,
      attemptCount: attempts.length,
      correctCount,
      accuracy: attempts.length > 0 ? correctCount / attempts.length : 0,
      latestAttempt,
      latestCorrect: latestAttempt?.correct ?? null,
      everCorrect: correctCount > 0,
    };
  });
}

/**
 * Builds aggregate statistics from per-question statistics.
 *
 * @param questionStats - per-question statistics
 * @returns aggregate statistics
 */
export function buildQuizStats(questionStats: QuestionStats[]): QuizStats {
  let attemptedCount = 0;
  let neverCorrectCount = 0;
  let latestMissCount = 0;
  let attemptCount = 0;
  let correctCount = 0;

  for (const stats of questionStats) {
    attemptCount += stats.attemptCount;
    correctCount += stats.correctCount;
    if (stats.attemptCount > 0) attemptedCount++;
    if (!stats.everCorrect) neverCorrectCount++;
    if (stats.latestCorrect === false) latestMissCount++;
  }

  return {
    questionCount: questionStats.length,
    attemptedCount,
    neverCorrectCount,
    latestMissCount,
    attemptCount,
    correctCount,
    accuracy: attemptCount > 0 ? correctCount / attemptCount : 0,
  };
}

/**
 * Normalizes option text for comparison.
 */
function normalizeOption(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Checks whether an MCQ option matches the stored answer.
 *
 * @param option - option text
 * @param answer - stored answer
 * @returns whether the option is correct
 */
export function isCorrectOption(option: string, answer: string): boolean {
  return normalizeOption(option) === normalizeOption(answer);
}

/**
 * Filters question stats for a manual practice mode.
 *
 * @param stats - per-question statistics
 * @param mode - practice mode
 * @returns matching question statistics
 */
export function filterQuestionStats(stats: QuestionStats[], mode: RetakeMode): QuestionStats[] {
  if (mode === "latest-miss") {
    return stats.filter((item) => item.latestCorrect === false);
  }
  if (mode === "never-correct") {
    return stats.filter((item) => !item.everCorrect);
  }
  return stats;
}
