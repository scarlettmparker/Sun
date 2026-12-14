import { usePageData } from "@sun/ssr/react";
import { Figure } from "@sun/components";

type ReviewCoverImageProps = {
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
 * Renders a review cover image from its presigned URL.
 */
const ReviewCoverImage = (props: ReviewCoverImageProps) => {
  const { coverKey, alt } = props;
  const { data: url } = usePageData<string | null>("url", "galleryImage", { key: coverKey });

  if (!url) {
    return null;
  }

  return <Figure src={url} alt={alt} />;
};

export default ReviewCoverImage;
