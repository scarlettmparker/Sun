import { Link } from "react-router-dom";
import { useTranslation } from "@sun/i18n";
import { usePageData } from "@sun/ssr/react";
import { Badge, Card, CardBody, CardHeader, CardTitle } from "@sun/components";
import type { BlogDetail } from "~/generated/graphql";
import ReviewCover from "~/components/blog/review-cover";
import { arrayValue, numberValue, ratingStars, reviewValues, stringValue } from "~/utils/review";
import styles from "./review-attributes.module.css";

type ReviewAttributesProps = {
  /**
   * Blog post id.
   */
  postId: string;
};

/**
 * Renders stored review attributes when present.
 */
const ReviewAttributes = (props: ReviewAttributesProps) => {
  const { postId } = props;
  const { t } = useTranslation("blog");
  const { data: detail } = usePageData<BlogDetail | null>("blogDetail", "blog/:id", {
    id: postId,
  });

  if (!detail || detail.post.type?.name !== "REVIEW") {
    return null;
  }

  const values = reviewValues(detail.propertySet?.values);
  if (Object.keys(values).length === 0) {
    return null;
  }

  const rating = numberValue(values, "rating");
  const ratingMax = numberValue(values, "ratingMax");
  const listenCount = numberValue(values, "listenCount");
  const year = numberValue(values, "year");
  const format = stringValue(values, "format");
  const mood = arrayValue(values, "mood");
  const tags = arrayValue(values, "tags");
  const coverKey = stringValue(values, "coverImageKey");

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("review.details")}</CardTitle>
      </CardHeader>
      <CardBody>
        <div className={styles.body}>
          {rating != null ? (
            <div className={styles.row}>
              <strong>{t("review.rating")}</strong>
              <span>{`${ratingStars(rating, ratingMax)} ${rating}/${ratingMax ?? 100}`}</span>
            </div>
          ) : null}
          {listenCount != null ? (
            <div className={styles.row}>
              <strong>{t("review.listen-count")}</strong>
              <span>{listenCount}</span>
            </div>
          ) : null}
          {mood.length ? (
            <div className={styles.row}>
              <strong>{t("review.mood")}</strong>
              <span className={styles.badges}>
                {mood.map((item) => (
                  <Badge key={item} variant="secondary">
                    {item}
                  </Badge>
                ))}
              </span>
            </div>
          ) : null}
          {tags.length ? (
            <div className={styles.row}>
              <strong>{t("review.tags")}</strong>
              <span className={styles.badges}>
                {tags.map((item) => (
                  <Badge key={item} variant="secondary">
                    {item}
                  </Badge>
                ))}
              </span>
            </div>
          ) : null}
          {detail.linkedPosts.length ? (
            <div className={styles.row}>
              <strong>{t("review.linked")}</strong>
              <span className={styles.links}>
                {detail.linkedPosts.map((post) => (
                  <Link key={post.id} to={`/blog/${post.id}`}>
                    {post.title}
                  </Link>
                ))}
              </span>
            </div>
          ) : null}
          {year != null ? (
            <div className={styles.row}>
              <strong>{t("review.year")}</strong>
              <span>{year}</span>
            </div>
          ) : null}
          {format ? (
            <div className={styles.row}>
              <strong>{t("review.format")}</strong>
              <span>{format}</span>
            </div>
          ) : null}
          {coverKey ? <ReviewCover coverKey={coverKey} alt={detail.post.title} /> : null}
        </div>
      </CardBody>
    </Card>
  );
};

export default ReviewAttributes;
