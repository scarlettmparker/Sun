import { QuestionType, type Answer, type Question } from "~/generated/graphql";
import {
  buildQuestionStats,
  buildQuizStats,
  filterQuestionStats,
  isCorrectOption,
  type BlogQuiz,
  type QuestionStats,
} from "~/utils/quiz";

/**
 * Builds a stored question for tests.
 */
function makeQuestion(id: string): Question {
  return {
    id,
    type: QuestionType.Fill,
    stem: `Stem ${id}`,
    answer: "answer",
    explanation: "explanation",
    options: null,
    remoteObject: [],
    createdAt: "2026-01-01T00:00:00Z",
  };
}

/**
 * Builds an answer attempt for tests.
 */
function makeAnswer(id: string, questionId: string, correct: boolean, createdAt: string): Answer {
  return {
    id,
    questionId,
    myAnswer: "response",
    correct,
    correctAnswer: "answer",
    createdAt,
  };
}

/**
 * Builds question statistics for filter tests.
 */
function makeStats(id: string, overrides: Partial<QuestionStats> = {}): QuestionStats {
  return {
    question: makeQuestion(id),
    attempts: [],
    attemptCount: 0,
    correctCount: 0,
    accuracy: 0,
    latestAttempt: null,
    latestCorrect: null,
    everCorrect: false,
    ...overrides,
  };
}

describe("buildQuestionStats", () => {
  it("orders attempts newest first and summarises one question", () => {
    const quiz: BlogQuiz = {
      questions: [makeQuestion("q1"), makeQuestion("q2")],
      answers: [
        makeAnswer("a1", "q1", true, "2026-01-01T10:00:00Z"),
        makeAnswer("a2", "q1", false, "2026-01-02T10:00:00Z"),
      ],
    };

    const stats = buildQuestionStats(quiz);

    expect(stats).toHaveLength(2);
    expect(stats[0].attempts.map((attempt) => attempt.id)).toEqual(["a2", "a1"]);
    expect(stats[0].attemptCount).toBe(2);
    expect(stats[0].correctCount).toBe(1);
    expect(stats[0].accuracy).toBe(0.5);
    expect(stats[0].latestAttempt?.id).toBe("a2");
    expect(stats[0].latestCorrect).toBe(false);
    expect(stats[0].everCorrect).toBe(true);
    expect(stats[1].attemptCount).toBe(0);
    expect(stats[1].latestAttempt).toBeNull();
    expect(stats[1].latestCorrect).toBeNull();
    expect(stats[1].everCorrect).toBe(false);
  });
});

describe("buildQuizStats", () => {
  it("aggregates attempts across questions", () => {
    const stats = buildQuestionStats({
      questions: [makeQuestion("q1"), makeQuestion("q2")],
      answers: [
        makeAnswer("a1", "q1", true, "2026-01-01T10:00:00Z"),
        makeAnswer("a2", "q1", false, "2026-01-02T10:00:00Z"),
      ],
    });

    expect(buildQuizStats(stats)).toEqual({
      questionCount: 2,
      attemptedCount: 1,
      neverCorrectCount: 1,
      latestMissCount: 1,
      attemptCount: 2,
      correctCount: 1,
      accuracy: 0.5,
    });
  });

  it("treats an empty quiz as zero accuracy", () => {
    expect(buildQuizStats([])).toEqual({
      questionCount: 0,
      attemptedCount: 0,
      neverCorrectCount: 0,
      latestMissCount: 0,
      attemptCount: 0,
      correctCount: 0,
      accuracy: 0,
    });
  });
});

describe("filterQuestionStats", () => {
  it("filters latest misses and questions never answered correctly", () => {
    const latestMiss = makeStats("q1", {
      latestCorrect: false,
      everCorrect: true,
      attemptCount: 1,
    });
    const mastered = makeStats("q2", {
      latestCorrect: true,
      everCorrect: true,
      attemptCount: 1,
    });
    const unseen = makeStats("q3");
    const stats = [latestMiss, mastered, unseen];

    expect(filterQuestionStats(stats, "all").map((item) => item.question.id)).toEqual([
      "q1",
      "q2",
      "q3",
    ]);
    expect(filterQuestionStats(stats, "latest-miss").map((item) => item.question.id)).toEqual([
      "q1",
    ]);
    expect(filterQuestionStats(stats, "never-correct").map((item) => item.question.id)).toEqual([
      "q3",
    ]);
  });
});

describe("isCorrectOption", () => {
  it("matches an option to the stored answer ignoring case and punctuation", () => {
    expect(isCorrectOption("The 18th century", "the 18th century!")).toBe(true);
    expect(isCorrectOption("The 19th century", "the 18th century!")).toBe(false);
  });
});
