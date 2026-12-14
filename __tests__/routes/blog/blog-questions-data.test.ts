import type { MockedFunction } from "vitest";
import { pageDataLoaders } from "@sun/ssr";
import "~/routes/blog/[id]/blog-questions-data";
import { executeDocument } from "@sun/api";

vi.mock("@sun/api", () => ({
  executeDocument: vi.fn(),
}));

const mockExecuteDocument = executeDocument as MockedFunction<typeof executeDocument>;

const question = {
  id: "q1",
  type: "FILL",
  stem: "Stem",
  answer: "answer",
  explanation: null,
  options: null,
  remoteObject: ["briareus:post:post-1"],
  createdAt: "2026-01-01T00:00:00Z",
};

const answer = {
  id: "a1",
  questionId: "q1",
  myAnswer: "response",
  correct: true,
  correctAnswer: "answer",
  createdAt: "2026-01-01T00:00:00Z",
};

/**
 * Runs all registered loaders for the quiz pattern and merges their slices.
 */
async function loadQuiz(id: string): Promise<Record<string, unknown>> {
  const loaders = pageDataLoaders["blog/:id/questions"] ?? [];
  const merged: Record<string, unknown> = {};
  for (const loader of loaders) {
    const result = await loader({ id }, {});
    if (result) {
      Object.assign(merged, result);
    }
  }
  return merged;
}

describe("Blog Questions Data Loader", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads questions and attempts in separate one-call loaders", async () => {
    const loaders = pageDataLoaders["blog/:id/questions"] ?? [];
    mockExecuteDocument
      .mockResolvedValueOnce({
        success: true,
        data: { questionQueries: { listQuestions: { items: [question] } } },
      })
      .mockResolvedValueOnce({
        success: true,
        data: { questionQueries: { listAnswersByRemoteObject: { items: [answer] } } },
      });

    const merged: Record<string, unknown> = {};
    for (const loader of loaders) {
      Object.assign(merged, await loader({ id: "post-1" }, {}));
    }

    expect(merged).toEqual({
      questions: [question],
      answers: [answer],
    });
    expect(mockExecuteDocument).toHaveBeenCalledTimes(2);
    expect(mockExecuteDocument.mock.calls[0][1]).toEqual({
      remoteObject: "briareus:post:post-1",
      pagination: { page: 0, size: 500 },
    });
    expect(mockExecuteDocument.mock.calls[1][1]).toMatchObject({
      remoteObject: "briareus:post:post-1",
    });
  });

  it("returns empty slices when both fetches fail", async () => {
    mockExecuteDocument
      .mockResolvedValueOnce({ success: false, error: "API Error" })
      .mockResolvedValueOnce({ success: false, error: "API Error" });

    await expect(loadQuiz("post-1")).resolves.toEqual({
      questions: [],
      answers: [],
    });
    expect(mockExecuteDocument).toHaveBeenCalledTimes(2);
  });

  it("returns empty slices when fetches throw", async () => {
    mockExecuteDocument
      .mockRejectedValueOnce(new Error("Network error"))
      .mockRejectedValueOnce(new Error("Network error"));

    await expect(loadQuiz("post-1")).resolves.toEqual({
      questions: [],
      answers: [],
    });
  });

  it("skips fetching for the create route", async () => {
    await expect(loadQuiz("create")).resolves.toEqual({
      questions: [],
      answers: [],
    });
    expect(mockExecuteDocument).not.toHaveBeenCalled();
  });
});
