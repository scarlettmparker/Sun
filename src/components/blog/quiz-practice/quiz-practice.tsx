import { useId, useState, useTransition } from "react";
import { useTranslation } from "@sun/i18n";
import { isFillCorrect } from "@sun/utils/nlp";
import { usePageData } from "@sun/ssr/react";
import { makeCacheKey, revalidatePageData } from "@sun/ssr";
import {
  Button,
  Card,
  CardBody,
  CardDescription,
  CardHeader,
  CardTitle,
  Form,
  FormField,
  FormFooter,
  FormItem,
  FormLabel,
  Input,
  Label,
  Select,
  SelectOption,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@sun/components";
import { QuestionType, type BlogPost, type Question } from "~/generated/graphql";
import QuestionDetails from "~/components/blog/question-details";
import { submitQuestionAnswer } from "~/server/actions/jocasta";
import { buildAnkiTsv, downloadAnkiTsv } from "~/utils/anki";
import {
  buildQuestionStats,
  buildQuizStats,
  filterQuestionStats,
  isCorrectOption,
  type BlogQuiz,
  type QuestionStats,
  type RetakeMode,
  type RetakeResult,
} from "~/utils/quiz";
import styles from "./quiz-practice.module.css";

type QuizPracticeProps = {
  /**
   * Blog post being viewed.
   */
  post: BlogPost;
};

/**
 * Renders quiz questions, attempts, practice, and Anki export.
 */
const QuizPractice = (props: QuizPracticeProps) => {
  const { post } = props;
  const { t } = useTranslation("blog");
  const modeId = useId();
  const { data: quiz } = usePageData<BlogQuiz>("quiz", "blog/:id/questions", {
    id: post.id,
  });
  const [mode, setMode] = useState<RetakeMode>("all");
  const [selectedStats, setSelectedStats] = useState<QuestionStats | null>(null);
  const [practiceQuestions, setPracticeQuestions] = useState<Question[] | null>(null);
  const [practiceIndex, setPracticeIndex] = useState(0);
  const [result, setResult] = useState<RetakeResult | null>(null);
  const [answerInput, setAnswerInput] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (!quiz || quiz.questions.length === 0) {
    return null;
  }

  const questionStats = buildQuestionStats(quiz);
  const quizStats = buildQuizStats(questionStats);
  const accuracy = Math.round(quizStats.accuracy * 100);
  const statsSummary = [
    t("quiz.stats.questions", { count: quizStats.questionCount }),
    t("quiz.stats.attempts", { count: quizStats.attemptCount }),
    t("quiz.stats.accuracy", { percent: accuracy }),
    t("quiz.stats.never-correct", { count: quizStats.neverCorrectCount }),
  ].join(", ");
  const modeCount = filterQuestionStats(questionStats, mode).length;
  const missedQuestionStats = filterQuestionStats(questionStats, "latest-miss");
  const currentQuestion = practiceQuestions?.[practiceIndex] ?? null;
  const isMcqQuestion =
    currentQuestion?.type === QuestionType.Mcq && (currentQuestion.options?.length ?? 0) > 0;
  const isShortQuestion = currentQuestion?.type === QuestionType.Short;
  const isLastQuestion = practiceQuestions ? practiceIndex + 1 >= practiceQuestions.length : false;

  /**
   * Starts a practice session for the selected mode.
   */
  const handleStart = () => {
    const selected = filterQuestionStats(questionStats, mode).map((stats) => stats.question);
    if (selected.length === 0) {
      return;
    }
    setPracticeQuestions(selected);
    setPracticeIndex(0);
    setResult(null);
    setAnswerInput("");
    setRevealed(false);
    setError(null);
  };

  /**
   * Saves one attempt and refreshes the quiz data.
   */
  const handleSubmit = (myAnswer: string, correct: boolean) => {
    if (!currentQuestion) {
      return;
    }
    setError(null);
    startTransition(async () => {
      try {
        await submitQuestionAnswer(currentQuestion.id, {
          myAnswer,
          correct,
          correctAnswer: currentQuestion.answer,
        });
        setResult({ myAnswer, correct });
        revalidatePageData([makeCacheKey("blog/:id/questions", { id: post.id })]);
      } catch {
        setError(t("quiz.retake.error"));
      }
    });
  };

  /**
   * Advances to the next practice question or ends the session.
   */
  const handleNext = () => {
    if (!practiceQuestions) {
      return;
    }
    if (practiceIndex + 1 >= practiceQuestions.length) {
      setPracticeQuestions(null);
      setPracticeIndex(0);
      setResult(null);
      setAnswerInput("");
      setRevealed(false);
      setError(null);
      return;
    }
    setPracticeIndex(practiceIndex + 1);
    setResult(null);
    setAnswerInput("");
    setRevealed(false);
    setError(null);
  };

  /**
   * Ends the active practice session.
   */
  const handleStop = () => {
    setPracticeQuestions(null);
    setPracticeIndex(0);
    setResult(null);
    setAnswerInput("");
    setRevealed(false);
    setError(null);
  };

  /**
   * Handles fill, short-answer, and reveal submissions.
   */
  const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isPending || !currentQuestion) {
      return;
    }
    if (isShortQuestion) {
      setRevealed(true);
      return;
    }
    const trimmed = answerInput.trim();
    if (!trimmed) {
      return;
    }
    handleSubmit(trimmed, isFillCorrect(trimmed, currentQuestion.answer));
  };

  /**
   * Downloads selected questions as an Anki TSV.
   */
  const exportQuestions = (questions: Question[], filename: string) => {
    const tsv = buildAnkiTsv(questions, {
      deckName: post.title,
      blogUrl: `${window.location.origin}/blog/${post.id}`,
    });
    downloadAnkiTsv(filename, tsv);
  };

  return (
    <>
      <Card>
        <CardHeader className={styles.header}>
          <div className={styles.header_text}>
            <CardTitle>{t("quiz.title")}</CardTitle>
            <CardDescription>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className={styles.stats_trigger} tabIndex={0}>
                    {t("quiz.stats.questions-label")}
                  </span>
                </TooltipTrigger>
                <TooltipContent>{statsSummary}</TooltipContent>
              </Tooltip>
            </CardDescription>
          </div>
          <div className={styles.header_actions}>
            <Button
              variant="secondary"
              onClick={() => exportQuestions(quiz.questions, "sun-quiz.tsv")}
            >
              {t("quiz.export.all")}
            </Button>
            <Button
              variant="secondary"
              disabled={quizStats.latestMissCount === 0}
              onClick={() =>
                exportQuestions(
                  missedQuestionStats.map((stats) => stats.question),
                  "sun-quiz-missed.tsv",
                )
              }
            >
              {t("quiz.export.missed")}
            </Button>
            <Button onClick={handleStart} disabled={modeCount === 0 || practiceQuestions != null}>
              {t("quiz.retake.practice")}
            </Button>
          </div>
        </CardHeader>
        <CardBody>
          <div className={styles.body}>
            {practiceQuestions && currentQuestion ? (
              <div className={styles.retake}>
                <div className={styles.session_header}>
                  <span>
                    {t("quiz.retake.progress", {
                      position: practiceIndex + 1,
                      total: practiceQuestions.length,
                    })}
                  </span>
                  <Button variant="secondary" onClick={handleStop} disabled={isPending}>
                    {t("quiz.retake.stop")}
                  </Button>
                </div>
                <h4 className={styles.question_title}>
                  {t(`quiz.type.${currentQuestion.type.toLowerCase()}`, {
                    defaultValue: currentQuestion.type,
                  })}
                </h4>
                <p className={styles.stem}>{currentQuestion.stem}</p>
                {result ? (
                  <div className={styles.result}>
                    <p className={styles.result_line}>
                      <strong>{result.correct ? t("quiz.correct") : t("quiz.incorrect")}</strong>
                    </p>
                    <p className={styles.result_line}>
                      {t("quiz.your-answer", { answer: result.myAnswer })}
                    </p>
                    <div className={styles.detail_row}>
                      <strong>{t("quiz.answer")}</strong>
                      <span className={styles.value}>{currentQuestion.answer}</span>
                    </div>
                    {currentQuestion.explanation ? (
                      <p className={styles.result_line}>{currentQuestion.explanation}</p>
                    ) : null}
                    <div className={styles.actions}>
                      <Button onClick={handleNext}>
                        {isLastQuestion ? t("quiz.retake.finish") : t("quiz.retake.next")}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    {isMcqQuestion ? (
                      <div className={styles.options}>
                        {(currentQuestion.options ?? []).map((option, index) => (
                          <Button
                            key={`${currentQuestion.id}-${index}`}
                            variant="secondary"
                            className={styles.option_button}
                            disabled={isPending}
                            onClick={() =>
                              handleSubmit(option, isCorrectOption(option, currentQuestion.answer))
                            }
                          >
                            {String.fromCharCode(65 + index)}. {option}
                          </Button>
                        ))}
                      </div>
                    ) : isShortQuestion && revealed ? (
                      <div className={styles.result}>
                        <p className={styles.result_line}>
                          {t("quiz.your-answer", { answer: answerInput.trim() })}
                        </p>
                        <div className={styles.detail_row}>
                          <strong>{t("quiz.answer")}</strong>
                          <span className={styles.value}>{currentQuestion.answer}</span>
                        </div>
                        {currentQuestion.explanation ? (
                          <p className={styles.result_line}>{currentQuestion.explanation}</p>
                        ) : null}
                        <div className={styles.actions}>
                          <Button
                            variant="secondary"
                            disabled={isPending}
                            onClick={() => handleSubmit(answerInput.trim(), true)}
                          >
                            {t("quiz.retake.right")}
                          </Button>
                          <Button
                            variant="secondary"
                            disabled={isPending}
                            onClick={() => handleSubmit(answerInput.trim(), false)}
                          >
                            {t("quiz.retake.wrong")}
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <Form onSubmit={handleFormSubmit}>
                        <FormField name="answer">
                          <FormLabel>{t("quiz.retake.your-answer-label")}</FormLabel>
                          <FormItem>
                            <Input
                              value={answerInput}
                              onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                                setAnswerInput(event.currentTarget.value)
                              }
                              placeholder={t("quiz.retake.placeholder")}
                              disabled={isPending}
                              autoComplete="off"
                            />
                          </FormItem>
                        </FormField>
                        <FormFooter>
                          <Button
                            type="submit"
                            disabled={isPending || (!isShortQuestion && !answerInput.trim())}
                          >
                            {isShortQuestion ? t("quiz.retake.reveal") : t("quiz.retake.check")}
                          </Button>
                        </FormFooter>
                      </Form>
                    )}
                    {error ? (
                      <p className={styles.error} role="alert">
                        {error}
                      </p>
                    ) : null}
                  </>
                )}
              </div>
            ) : (
              <>
                <div className={styles.controls}>
                  <Label htmlFor={modeId}>{t("quiz.retake.mode-label")}</Label>
                  <Select
                    id={modeId}
                    value={mode}
                    onChange={(event: React.ChangeEvent<HTMLSelectElement>) =>
                      setMode(event.currentTarget.value as RetakeMode)
                    }
                  >
                    <SelectOption value="all">
                      {t("quiz.retake.mode.all", { count: quizStats.questionCount })}
                    </SelectOption>
                    <SelectOption value="latest-miss">
                      {t("quiz.retake.mode.latest-miss", { count: quizStats.latestMissCount })}
                    </SelectOption>
                    <SelectOption value="never-correct">
                      {t("quiz.retake.mode.never-correct", {
                        count: quizStats.neverCorrectCount,
                      })}
                    </SelectOption>
                  </Select>
                </div>
                <div className={styles.list_body}>
                  {questionStats.map((stats) => (
                    <Button
                      key={stats.question.id}
                      variant="secondary"
                      className={styles.question_button}
                      onClick={() => setSelectedStats(stats)}
                    >
                      <span className={styles.question_stem}>{stats.question.stem}</span>
                      <span className={styles.question_meta}>
                        {t("quiz.stats.attempts", { count: stats.attemptCount })}
                      </span>
                    </Button>
                  ))}
                </div>
              </>
            )}
          </div>
        </CardBody>
      </Card>
      <QuestionDetails stats={selectedStats} onClose={() => setSelectedStats(null)} />
    </>
  );
};

export default QuizPractice;
