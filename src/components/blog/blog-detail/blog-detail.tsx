import { Suspense, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "@sun/i18n";
import { usePageData } from "@sun/ssr/react";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  MarkdownViewer,
  ScrollArea,
} from "@sun/components";
import {
  ArrowDownTrayOutline,
  EllipsisVerticalOutline,
  PlusOutline,
  TrashOutline,
} from "preact-heroicons";
import type { BlogPost, LocateBlogPostQuery } from "~/generated/graphql";
import BlogBreadcrumb from "~/components/blog/blog-breadcrumb";
import KnowledgeGraph from "~/components/knowledge/knowledge-graph";
import KnowledgeChildren from "~/components/knowledge/knowledge-children";
import { KnowledgeChildrenSkeleton } from "~/components/knowledge/knowledge-children/skeletons";
import AttachedTexts from "~/components/knowledge/attached-texts";
import QuizPractice from "~/components/blog/quiz-practice";
import { QuizPracticeSkeleton } from "~/components/blog/quiz-practice/skeletons";
import AttachTextPicker from "~/components/blog/attach-text-picker";
import IngestBlogDialog from "~/components/blog/ingest-blog-dialog";
import ConfirmDeleteBlogDialog from "~/components/blog/confirm-delete-blog-dialog";
import { useNavPortal } from "~/components/layout/menu/top-nav-bar/nav-portal-context";
import styles from "./blog-detail.module.css";

/**
 * Renders a single blog post with breadcrumb.
 */
const BlogDetail = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation("blog");
  const { data } = usePageData<LocateBlogPostQuery["blogQueries"]["locateBlogPost"]>(
    "blogPost",
    "blog/:id",
    { id },
  );
  const [ingestOpen, setIngestOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const { setInnerSlot } = useNavPortal();

  if (data?.content) {
    // fall through
  } else {
    return null;
  }

  const handleCreateChild = () => {
    const typeParam = data.type?.name == null ? "" : `&type=${encodeURIComponent(data.type.name)}`;
    navigate(
      `/blog/create?parentId=${id}&from=${encodeURIComponent(location.pathname)}${typeParam}`,
    );
  };

  return (
    <div
      id="blog-detail-wrapper"
      ref={(el) => el?.setAttribute("data-ref", "blog-detail-wrapper")}
      className={styles.detail_wrapper}
    >
      <div
        id="blog-detail-nav-slot"
        ref={(el) => {
          setInnerSlot(el);
          if (el) el.setAttribute("data-ref", "blog-detail-nav-slot");
        }}
        className={styles.nav_slot}
      />
      <BlogBreadcrumb post={data as BlogPost} />
      <div className={styles.columns}>
        <div className={styles.left_column}>
          <Card>
            <CardHeader className={styles.header}>
              <CardTitle className={styles.title}>{data.title}</CardTitle>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="secondary"
                    size="icon"
                    title={t("detail.delete-title")}
                    aria-label={t("detail.delete-title")}
                  >
                    <EllipsisVerticalOutline width={16} height={16} />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => setIngestOpen(true)}>
                    <ArrowDownTrayOutline className={styles.menu_icon} width={16} height={16} />
                    {t("ingest.open-label")}
                  </DropdownMenuItem>
                  <DropdownMenuItem variant="destructive" onClick={() => setDeleteOpen(true)}>
                    <TrashOutline className={styles.menu_icon} width={16} height={16} />
                    {t("detail.delete-submit")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </CardHeader>
            <CardBody>
              <ScrollArea maxHeight="36rem">
                <MarkdownViewer className={styles.blog_body}>{data.content}</MarkdownViewer>
              </ScrollArea>
            </CardBody>
          </Card>
          <Suspense fallback={<QuizPracticeSkeleton />}>
            <QuizPractice post={data as BlogPost} />
          </Suspense>
          <KnowledgeGraph post={data as BlogPost} />
        </div>
        <div className={styles.right_column}>
          <AttachTextPicker postId={data.id} />
          <AttachedTexts attachedTexts={data.attachedTexts ?? []} />
          <Suspense fallback={<KnowledgeChildrenSkeleton />}>
            <KnowledgeChildren postId={data.id} />
          </Suspense>
        </div>
      </div>
      <div className={styles.actions}>
        <Button
          title={t("detail.create-child.title")}
          aria-label={t("detail.create-child.title")}
          onClick={handleCreateChild}
        >
          <PlusOutline className={styles.action_icon} width={16} height={16} />
          <span>{t("form.create.label")}</span>
        </Button>
      </div>
      <IngestBlogDialog
        open={ingestOpen}
        onOpenChange={setIngestOpen}
        parentId={id}
        parentTypeName={data.type?.name ?? null}
      />
      <ConfirmDeleteBlogDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        post={data as BlogPost}
        t={t}
      />
    </div>
  );
};

export default BlogDetail;
