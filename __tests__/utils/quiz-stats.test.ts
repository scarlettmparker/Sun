import { QuestionType, type Answer, type Question } from "~/generated/graphql";
import { buildQuestionStats, buildQuizStats, type BlogQuiz } from "~/utils/quiz-stats";

function question(id: string): Question {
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

function answer(id: string, questionId: string, correct: boolean, createdAt: string): Answer {
  return {
    id,
    questionId,
    myAnswer: "response",
    correct,
    correctAnswer: "answer",
    createdAt,
  };
}

describe("buildQuestionStats", () => {
  it("orders attempts newest first and summarises one question", () => {
    const quiz: BlogQuiz = {
      questions: [question("q1"), question("q2")],
      answers: [
        answer("a1", "q1", true, "2026-01-01T10:00:00Z"),
        answer("a2", "q1", false, "2026-01-02T10:00:00Z"),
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
      questions: [question("q1"), question("q2")],
      answers: [
        answer("a1", "q1", true, "2026-01-01T10:00:00Z"),
        answer("a2", "q1", false, "2026-01-02T10:00:00Z"),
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
