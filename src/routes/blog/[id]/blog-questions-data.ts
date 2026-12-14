import { defineLoader } from "@sun/ssr";
import { fetchBlogQuestions, fetchQuestionAnswers } from "~/utils/api";
import { postRemoteObject } from "~/utils/remote-object";

/**
 * Loads stored questions for a blog post.
 */
defineLoader({
  pattern: "blog/:id/questions",
  async loader(params) {
    const id = typeof params.id === "string" ? params.id : "";
    if (!id || id === "create") {
      return { questions: [] };
    }
    try {
      const questionsResult = await fetchBlogQuestions(postRemoteObject(id));
      const questions = questionsResult.success
        ? (questionsResult.data?.questionQueries.listQuestions.items ?? [])
        : [];
      return { questions };
    } catch {
      return { questions: [] };
    }
  },
});

/**
 * Loads stored attempts for a blog post.
 */
defineLoader({
  pattern: "blog/:id/questions",
  async loader(params) {
    const id = typeof params.id === "string" ? params.id : "";
    if (!id || id === "create") {
      return { answers: [] };
    }
    try {
      const answersResult = await fetchQuestionAnswers(postRemoteObject(id));
      const answers = answersResult.success
        ? (answersResult.data?.questionQueries.listAnswersByRemoteObject.items ?? [])
        : [];
      return { answers };
    } catch {
      return { answers: [] };
    }
  },
});
