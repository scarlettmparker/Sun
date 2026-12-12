import { defineLoader } from "@sun/ssr";
import { fetchBlogQuestions, fetchQuestionAnswers } from "~/utils/api";
import type { BlogQuiz } from "~/utils/quiz-stats";
import { postRemoteObject } from "~/utils/remote-object";

const EMPTY_QUIZ: BlogQuiz = { questions: [], answers: [] };

/**
 * Loads stored questions and attempts for a blog post.
 */
defineLoader({
  pattern: "blog/:id/questions",
  async loader(params) {
    const id = typeof params.id === "string" ? params.id : "";
    if (!id || id === "create") {
      return { quiz: EMPTY_QUIZ };
    }
    try {
      const questionsResult = await fetchBlogQuestions(postRemoteObject(id));
      const questions = questionsResult.success
        ? (questionsResult.data?.questionQueries.listQuestions.items ?? [])
        : [];
      if (!questions.length) {
        return { quiz: EMPTY_QUIZ };
      }
      const answersResult = await fetchQuestionAnswers(questions.map((question) => question.id));
      const answers = answersResult.success
        ? (answersResult.data?.questionQueries.listAnswers.items ?? [])
        : [];
      return { quiz: { questions, answers } };
    } catch {
      return { quiz: EMPTY_QUIZ };
    }
  },
});
