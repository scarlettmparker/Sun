import { Suspense } from "react";
import { Skeleton } from "@sun/components";
import ReviewCoverImage from "~/components/blog/review-cover-image";

type ReviewCoverProps = {
  /**
   * Gallery cover object key.
   */
  coverKey: string;
  /**
   * Cover alt text.
   */
  alt: string;
};

/**
 * Suspends while a review cover image URL loads.
 */
const ReviewCover = (props: ReviewCoverProps) => {
  const { coverKey, alt } = props;

  return (
    <Suspense fallback={<Skeleton style={{ width: "100%", height: "12rem" }} />}>
      <ReviewCoverImage coverKey={coverKey} alt={alt} />
    </Suspense>
  );
};

export default ReviewCover;
