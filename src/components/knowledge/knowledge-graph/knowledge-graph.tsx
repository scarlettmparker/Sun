import { Suspense } from "react";
import KnowledgeChildren from "~/components/knowledge/knowledge-children";
import { KnowledgeChildrenSkeleton } from "~/components/knowledge/knowledge-children/skeletons";
import AttachedTexts from "~/components/knowledge/attached-texts";
import { AttachedTextsSkeleton } from "~/components/knowledge/attached-texts/skeletons";
import RelatedPosts from "~/components/knowledge/related-posts";
import { RelatedPostsSkeleton } from "~/components/knowledge/related-posts/skeletons";
import RelatedGallery from "~/components/knowledge/related-gallery";
import { RelatedGallerySkeleton } from "~/components/knowledge/related-gallery/skeletons";
import styles from "./knowledge-graph.module.css";
import { BlogPost } from "~/generated/graphql";
import { isPostRemoteObject } from "~/utils/remote-object";

type KnowledgeGraphProps = {
  /**
   * Blog post to render graph for.
   */
  post: BlogPost;
};

/**
 * Renders children tree and related graph edges for a post.
 */
const KnowledgeGraph = (props: KnowledgeGraphProps) => {
  const { post } = props;
  const remoteObject = post.remoteObject ?? [];
  const blogTargets = remoteObject.filter(isPostRemoteObject);
  const galleryTargets = remoteObject.filter((value) => value.startsWith("cerberus:gallery:"));

  return (
    <div className={styles.graph_wrapper}>
      <Suspense fallback={<KnowledgeChildrenSkeleton />}>
        <KnowledgeChildren postId={post.id} />
      </Suspense>
      <Suspense fallback={<AttachedTextsSkeleton />}>
        <AttachedTexts attachedTexts={post.attachedTexts ?? []} />
      </Suspense>
      <Suspense fallback={<RelatedGallerySkeleton />}>
        <RelatedGallery ids={galleryTargets} postId={post.id} />
      </Suspense>
      {blogTargets.length > 0 ? (
        <Suspense fallback={<RelatedPostsSkeleton />}>
          <RelatedPosts ids={blogTargets} />
        </Suspense>
      ) : null}
    </div>
  );
};

export default KnowledgeGraph;
