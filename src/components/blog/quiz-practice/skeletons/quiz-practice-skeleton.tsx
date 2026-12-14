import { Card, CardBody, CardHeader, Skeleton } from "@sun/components";
import styles from "./quiz-practice-skeleton.module.css";

/**
 * Skeleton for the quiz section.
 */
const QuizPracticeSkeleton = () => {
  return (
    <Card>
      <CardHeader>
        <Skeleton className={styles.title} />
      </CardHeader>
      <CardBody>
        <div className={styles.rows}>
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className={styles.row} />
          ))}
        </div>
      </CardBody>
    </Card>
  );
};

export default QuizPracticeSkeleton;
