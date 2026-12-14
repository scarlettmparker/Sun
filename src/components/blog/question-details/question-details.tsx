import { useTranslation } from "@sun/i18n";
import { formatDate } from "@sun/utils";
import { Accordion, AccordionContent, AccordionTrigger, Badge } from "@sun/components";
import { QuestionType } from "~/generated/graphql";
import type { QuestionStats } from "~/utils/quiz-stats";
import styles from "./question-details.module.css";

const TYPE_KEYS: Record<QuestionType, string> = {
  [QuestionType.Mcq]: "quiz.type.mcq",
  [QuestionType.Fill]: "quiz.type.fill",
  [QuestionType.Short]: "quiz.type.short",
};

type QuestionDetailsProps = {
  /**
   * Attempt statistics for the question.
   */
  stats: QuestionStats;
};

/**
 * Checks whether an MCQ option matches the stored answer.
 *
 * @param option - option text
 * @param answer - stored answer
 * @returns whether the option is correct
 */
function isCorrectOption(option: string, answer: string): boolean {
  const normalize = (value: string) =>
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  return normalize(option) === normalize(answer);
}

/**
 * Renders one question with its answer, explanation, and attempts.
 */
const QuestionDetails = (props: QuestionDetailsProps) => {
  const { stats } = props;
  const { question, attempts } = stats;
  const { t } = useTranslation("blog");

  return (
    <Accordion>
      <AccordionTrigger>
        <span className={styles.trigger_content}>
          <Badge variant="secondary">{t(TYPE_KEYS[question.type])}</Badge>
          <span className={styles.stem}>{question.stem}</span>
          <span className={styles.attempt_summary}>
            {t("quiz.stats.attempts", { count: stats.attemptCount })}
          </span>
        </span>
      </AccordionTrigger>
      <AccordionContent>
        <div className={styles.content}>
          {question.type === QuestionType.Mcq && question.options?.length ? (
            <ol className={styles.options}>
              {question.options.map((option, index) => (
                <li key={`${question.id}-${index}`} className={styles.option}>
                  <span className={styles.option_text}>
                    {String.fromCharCode(65 + index)}. {option}
                  </span>
                  {isCorrectOption(option, question.answer) ? (
                    <Badge>{t("quiz.correct")}</Badge>
                  ) : null}
                </li>
              ))}
            </ol>
          ) : null}
          <div className={styles.detail_row}>
            <strong>{t("quiz.answer")}</strong>
            <span className={styles.value}>{question.answer}</span>
          </div>
          {question.explanation ? (
            <div className={styles.detail_row}>
              <strong>{t("quiz.explanation")}</strong>
              <span className={styles.value}>{question.explanation}</span>
            </div>
          ) : null}
          <div className={styles.attempts}>
            <strong>{t("quiz.history")}</strong>
            {attempts.length > 0 ? (
              <ul className={styles.attempt_list}>
                {attempts.map((attempt) => (
                  <li key={attempt.id} className={styles.attempt}>
                    <Badge variant={attempt.correct ? "default" : "secondary"}>
                      {attempt.correct ? t("quiz.correct") : t("quiz.incorrect")}
                    </Badge>
                    <span className={styles.attempt_date}>{formatDate(attempt.createdAt)}</span>
                    <span className={styles.attempt_answer}>
                      {t("quiz.your-answer", { answer: attempt.myAnswer })}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.no_attempts}>{t("quiz.no-attempts")}</p>
            )}
          </div>
        </div>
      </AccordionContent>
    </Accordion>
  );
};

export default QuestionDetails;
