import { usePageData } from "@sun/ssr/react";
import { Badge } from "@sun/components";
import { CEFR_TO_KEY } from "~/utils/cefr";
import styles from "./attach-text-level-badge.module.css";

type AttachTextLevelBadgeProps = {
  /**
   * CEFR level code for the text.
   */
  level: string;
};

/**
 * Renders a reader text level badge with its configured colour.
 */
const AttachTextLevelBadge = (props: AttachTextLevelBadgeProps) => {
  const { level } = props;
  const { data: levelColours } = usePageData<Record<string, string> | null>(
    "levelColours",
    "levelColours",
  );
  const colour = levelColours?.[CEFR_TO_KEY[level]];

  return (
    <Badge className={styles.item_level} style={colour ? { backgroundColor: colour } : undefined}>
      {level}
    </Badge>
  );
};

export default AttachTextLevelBadge;
