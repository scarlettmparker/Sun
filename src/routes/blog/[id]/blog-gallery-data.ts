import { defineLoader } from "@sun/ssr";
import { executeDocument } from "@sun/api";
import {
  ListGalleryItemsByRemoteObjectsDocument,
  type ListGalleryItemsByRemoteObjectsQuery,
} from "~/generated/graphql";
import { postRemoteObject } from "~/utils/remote-object";

/**
 * Loads gallery items by remoteObject ids, merging both directions.
 */
defineLoader({
  pattern: "blog/gallery",
  async loader(params) {
    const rawIds = (params as Record<string, unknown>).ids;
    const rawPostId = (params as Record<string, unknown>).postId;
    let ids: string[] = [];
    if (Array.isArray(rawIds)) {
      ids = rawIds as string[];
    } else if (typeof rawIds === "string") {
      try {
        ids = JSON.parse(rawIds) as string[];
      } catch {
        ids = [];
      }
    }
    const postId = typeof rawPostId === "string" ? rawPostId : null;
    const inverseIds = postId ? [postRemoteObject(postId)] : [];
    const allIds = [...ids, ...inverseIds];
    if (!allIds.length) {
      return {
        galleryItems: [] as NonNullable<
          ListGalleryItemsByRemoteObjectsQuery["galleryQueries"]["listByRemoteObjects"]
        >,
      };
    }
    try {
      const result = await executeDocument<ListGalleryItemsByRemoteObjectsQuery>(
        ListGalleryItemsByRemoteObjectsDocument,
        { ids: allIds },
      );
      const items = result.success
        ? ((result.data as ListGalleryItemsByRemoteObjectsQuery | undefined)?.galleryQueries
            ?.listByRemoteObjects ?? [])
        : [];
      const seen = new Set<string>();
      const galleryItems = (items ?? []).filter((item) => {
        if (item == null || seen.has(item.id)) {
          return false;
        }
        seen.add(item.id);
        return true;
      });
      return { galleryItems };
    } catch {
      return {
        galleryItems: [] as NonNullable<
          ListGalleryItemsByRemoteObjectsQuery["galleryQueries"]["listByRemoteObjects"]
        >,
      };
    }
  },
});
