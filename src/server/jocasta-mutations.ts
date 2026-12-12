import { defineMutation, MutationError } from "@sun/ssr";
import { mutateSubmitAnswer } from "~/utils/api";
import type { AnswerInput } from "~/generated/graphql";

/**
 * Records an answer attempt for a stored question.
 */
defineMutation({
  path: "jocasta/submit-answer",
  async handler(body: Record<string, unknown>) {
    const questionId = body.questionId;
    const input = body.input;
    if (typeof questionId !== "string" || !questionId.trim() || input == null) {
      throw new MutationError("Invalid input");
    }
    const answerInput = input as AnswerInput;
    if (
      typeof answerInput.myAnswer !== "string" ||
      typeof answerInput.correct !== "boolean" ||
      typeof answerInput.correctAnswer !== "string"
    ) {
      throw new MutationError("Invalid input");
    }
    const result = await mutateSubmitAnswer(questionId, answerInput);
    const response = result.data?.questionMutations.submitAnswer;
    if (response == null) {
      throw new MutationError(result.error ?? "Failed to submit answer");
    }
    return response;
  },
});
