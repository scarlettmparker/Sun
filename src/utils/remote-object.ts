const POST_PREFIX = "briareus:post:";

/**
 * Builds the remote-object key for a blog post.
 *
 * @param id - Blog post id
 * @returns Remote-object key
 */
export function postRemoteObject(id: string): string {
  return `${POST_PREFIX}${id}`;
}

/**
 * Checks whether a remote-object key points at a blog post.
 *
 * @param value - Remote-object key
 * @returns Whether the key is a blog post key
 */
export function isPostRemoteObject(value: string): boolean {
  return value.startsWith(POST_PREFIX);
}
