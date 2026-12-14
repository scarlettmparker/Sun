import { Suspense } from "react";
import { usePageData } from "@sun/ssr/react";
import type { BlogPost, Question } from "~/generated/graphql";
import QuizPracticeContent from "~/components/blog/quiz-practice-content";
import { QuizPracticeSkeleton } from "./skeletons";

type QuizPracticeProps = {
  /**
   * Blog post being viewed.
   */
  post: BlogPost;
};

/**
 * Loads stored quiz questions and renders the practice section.
 */
const QuizPractice = (props: QuizPracticeProps) => {
  const { post } = props;
  const { data: questions } = usePageData<Question[]>("questions", "blog/:id/questions", {
    id: post.id,
  });

  if (!questions || questions.length === 0) {
    return null;
  }

  return (
    <Suspense fallback={<QuizPracticeSkeleton />}>
      <QuizPracticeContent post={post} questions={questions} />
    </Suspense>
  );
};

export default QuizPractice;
