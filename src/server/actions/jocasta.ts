import { executeMutation } from "@sun/ssr";
import type { AnswerInput, SubmitAnswerResponse } from "~/generated/graphql";

/**
 * Records an answer attempt for a stored question.
 */
export async function submitQuestionAnswer(
  questionId: string,
  input: AnswerInput,
): Promise<SubmitAnswerResponse> {
  return executeMutation<SubmitAnswerResponse>("jocasta/submit-answer", {
    questionId,
    input,
  });
}
