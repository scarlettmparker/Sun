import { defineLoader } from "@sun/ssr";
import { executeDocument } from "@sun/api";
import {
  GetPresignedDownloadUrlDocument,
  type GetPresignedDownloadUrlMutation,
} from "~/generated/graphql";

/**
 * Loads a presigned URL for a gallery object key.
 */
defineLoader({
  pattern: "galleryImage",
  async loader(params) {
    const key = params.key as string;
    if (!key) return { url: null };
    try {
      const result = await executeDocument<GetPresignedDownloadUrlMutation>(
        GetPresignedDownloadUrlDocument,
        { input: { bucket: "gallery", key } },
      );
      const url = result.success
        ? (result.data?.filestoreMutations?.getPresignedDownloadUrl?.url ?? null)
        : null;
      return { url };
    } catch {
      return { url: null };
    }
  },
});
