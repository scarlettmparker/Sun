import { useTranslation } from "@sun/i18n";
import { usePageData } from "@sun/ssr/react";
import { Badge, Card, CardBody, CardHeader, CardTitle } from "@sun/components";
import QuestionDetails from "~/components/blog/question-details";
import { buildQuestionStats, buildQuizStats, type BlogQuiz } from "~/utils/quiz-stats";
import styles from "./quiz-practice-items.module.css";

type QuizPracticeItemsProps = {
  /**
   * Blog post id.
   */
  postId: string;
};

/**
 * Renders quiz questions, answers, and attempt statistics.
 */
const QuizPracticeItems = (props: QuizPracticeItemsProps) => {
  const { postId } = props;
  const { t } = useTranslation("blog");
  const { data: quiz } = usePageData<BlogQuiz>("quiz", "blog/:id/questions", {
    id: postId,
  });

  if (!quiz || quiz.questions.length === 0) {
    return null;
  }

  const questionStats = buildQuestionStats(quiz);
  const quizStats = buildQuizStats(questionStats);
  const accuracy = Math.round(quizStats.accuracy * 100);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("quiz.title")}</CardTitle>
        <div className={styles.stats}>
          <Badge variant="secondary">
            {t("quiz.stats.questions", { count: quizStats.questionCount })}
          </Badge>
          <Badge variant="secondary">
            {t("quiz.stats.attempts", { count: quizStats.attemptCount })}
          </Badge>
          <Badge variant="secondary">{t("quiz.stats.accuracy", { percent: accuracy })}</Badge>
          <Badge variant="secondary">
            {t("quiz.stats.never-correct", {
              count: quizStats.neverCorrectCount,
            })}
          </Badge>
        </div>
      </CardHeader>
      <CardBody>
        <div className={styles.list_body}>
          {questionStats.map((stats) => (
            <QuestionDetails key={stats.question.id} stats={stats} />
          ))}
        </div>
      </CardBody>
    </Card>
  );
};

export default QuizPracticeItems;
