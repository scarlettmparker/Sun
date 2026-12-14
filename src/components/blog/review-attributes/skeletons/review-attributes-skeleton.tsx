import { Card, CardBody, CardHeader, Skeleton } from "@sun/components";
import styles from "./review-attributes-skeleton.module.css";

/**
 * Skeleton for review attributes.
 */
const ReviewAttributesSkeleton = () => (
  <Card>
    <CardHeader>
      <Skeleton className={styles.title} />
    </CardHeader>
    <CardBody>
      <div className={styles.rows}>
        <Skeleton className={styles.row} />
        <Skeleton className={styles.row} />
      </div>
    </CardBody>
  </Card>
);

export default ReviewAttributesSkeleton;
