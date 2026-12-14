import { useTranslation } from "@sun/i18n";
import { formatDate } from "@sun/utils";
import {
  Button,
  Dialog,
  DialogBody,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@sun/components";
import { Check } from "lucide-preact";
import { QuestionType } from "~/generated/graphql";
import { isCorrectOption, type QuestionStats } from "~/utils/quiz";
import styles from "./question-details.module.css";

type QuestionDetailsProps = {
  /**
   * Attempt statistics for the question, or null when closed.
   */
  stats: QuestionStats | null;
  /**
   * Called to close the dialog.
   */
  onClose: () => void;
};

/**
 * Dialog showing a question's answer, explanation, and attempts.
 */
const QuestionDetails = (props: QuestionDetailsProps) => {
  const { stats, onClose } = props;
  const { t } = useTranslation("blog");

  if (!stats) {
    return null;
  }

  const { question, attempts } = stats;

  return (
    <Dialog open onOpenChange={(open: boolean) => !open && onClose()}>
      <DialogHeader>
        <DialogTitle>
          {t(`quiz.type.${question.type.toLowerCase()}`, { defaultValue: question.type })}
        </DialogTitle>
      </DialogHeader>
      <DialogBody>
        <div className={styles.body}>
          <p className={styles.stem}>{question.stem}</p>
          {question.type === QuestionType.Mcq && question.options?.length ? (
            <ol className={styles.options}>
              {question.options.map((option, index) => (
                <li key={`${question.id}-${index}`} className={styles.option}>
                  <span className={styles.option_text}>
                    {String.fromCharCode(65 + index)}. {option}
                  </span>
                  {isCorrectOption(option, question.answer) ? (
                    <span className={styles.correct_marker}>
                      <Check width={16} height={16} aria-hidden />
                      {t("quiz.correct")}
                    </span>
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
                    <strong>{attempt.correct ? t("quiz.correct") : t("quiz.incorrect")}</strong>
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
      </DialogBody>
      <DialogFooter>
        <Button variant="secondary" onClick={onClose}>
          {t("quiz.close")}
        </Button>
      </DialogFooter>
    </Dialog>
  );
};

export default QuestionDetails;
