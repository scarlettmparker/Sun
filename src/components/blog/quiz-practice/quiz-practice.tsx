import { Suspense } from "react";
import QuizPracticeItems from "~/components/blog/quiz-practice-items";
import { QuizPracticeSkeleton } from "./skeletons";

type QuizPracticeProps = {
  /**
   * Blog post id.
   */
  postId: string;
};

/**
 * Renders the quiz section with a loading skeleton.
 */
const QuizPractice = (props: QuizPracticeProps) => {
  const { postId } = props;

  return (
    <Suspense fallback={<QuizPracticeSkeleton />}>
      <QuizPracticeItems postId={postId} />
    </Suspense>
  );
};

export default QuizPractice;
