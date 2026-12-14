import { defineLoader } from "@sun/ssr";
import { executeDocument } from "@sun/api";
import { BlogDetailDocument, type BlogDetailQuery, type BlogPost } from "~/generated/graphql";

const EMPTY_POST: BlogPost = { id: "", title: "", attachedTexts: [] };

/**
 * Loads a single blog post and its detail aggregate.
 */
defineLoader({
  pattern: "blog/:id",
  async loader(params) {
    const id = typeof params.id === "string" ? params.id : "";
    if (!id || id === "create") {
      return { blogPost: EMPTY_POST, blogDetail: null };
    }
    try {
      const result = await executeDocument<BlogDetailQuery>(BlogDetailDocument, { id });
      const detail = result.success ? (result.data?.blogQueries?.blogDetail ?? null) : null;
      return { blogPost: detail?.post ?? EMPTY_POST, blogDetail: detail };
    } catch {
      return { blogPost: EMPTY_POST, blogDetail: null };
    }
  },
});
