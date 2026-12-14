package com.sun.briareus.graphql.services;

import com.sun.briareus.model.PostEntity;
import com.sun.briareus.repository.PostRepository;
import com.sun.dionysus.service.KeyDetailService;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;

/**
 * Synchronizes the reviewable-media key detail tag with review posts.
 */
@Service
public class ReviewKeyTagService {

  private static final String REVIEW_TYPE = "REVIEW";
  private static final String TAG_SLUG = "reviewable-media";
  private static final String KEY_PREFIX = "dionysus:key:";

  private final PostRepository postRepository;
  private final KeyDetailService keyDetailService;

  public ReviewKeyTagService(PostRepository postRepository, KeyDetailService keyDetailService) {
    this.postRepository = postRepository;
    this.keyDetailService = keyDetailService;
  }

  /**
   * Returns whether a post is a review.
   *
   * @param post the post
   * @return true when the post type is REVIEW
   */
  public boolean isReview(PostEntity post) {
    return post != null && post.getType() != null && REVIEW_TYPE.equals(post.getType().getName());
  }

  /**
   * Synchronizes tags after a post transition from old remote objects to new ones.
   *
   * @param wasReview whether the post was a review before the change
   * @param previousRemoteObjects remote objects before the change
   * @param post saved post
   */
  public void syncForTransition(
      boolean wasReview, List<String> previousRemoteObjects, PostEntity post) {
    Set<String> keys = new LinkedHashSet<>();
    if (wasReview) {
      keys.addAll(extractKeyTargets(previousRemoteObjects));
    }
    if (isReview(post)) {
      keys.addAll(extractKeyTargets(post.getRemoteObject()));
    }
    syncKeys(keys);
  }

  /**
   * Synchronizes tags for a newly created post.
   *
   * @param post saved post
   */
  public void syncForPost(PostEntity post) {
    syncForTransition(false, List.of(), post);
  }

  /**
   * Synchronizes tags after deleting review posts.
   *
   * @param deletedRemoteObjects remote objects owned by deleted review posts
   */
  public void syncAfterDelete(List<String> deletedRemoteObjects) {
    syncKeys(extractKeyTargets(deletedRemoteObjects));
  }

  /**
   * Extracts canonical key remote objects from a remote object list.
   *
   * @param remoteObjects remote objects
   * @return key remote objects
   */
  private Set<String> extractKeyTargets(List<String> remoteObjects) {
    Set<String> keys = new LinkedHashSet<>();
    if (remoteObjects == null) {
      return keys;
    }
    for (String value : remoteObjects) {
      if (value == null || !value.startsWith(KEY_PREFIX)) {
        continue;
      }
      String rest = value.substring(KEY_PREFIX.length());
      int slash = rest.indexOf('/');
      if (slash > 0 && slash < rest.length() - 1 && !rest.endsWith("/")) {
        keys.add(value);
      }
    }
    return keys;
  }

  /**
   * Adds or removes the tag for each key based on remaining reviews.
   *
   * @param keys canonical key remote objects
   */
  private void syncKeys(Set<String> keys) {
    if (keys.isEmpty()) {
      return;
    }
    postRepository.flush();
    for (String keyRemoteObject : keys) {
      List<PostEntity> holders =
          postRepository.findByRemoteObjectsIn(new String[] {keyRemoteObject});
      boolean reviewed = holders.stream().anyMatch(this::isReview);
      String rest = keyRemoteObject.substring(KEY_PREFIX.length());
      int slash = rest.indexOf('/');
      String bucket = rest.substring(0, slash);
      String keyPath = rest.substring(slash + 1);
      if (reviewed) {
        keyDetailService.addTag(bucket, keyPath, TAG_SLUG);
      } else {
        keyDetailService.removeTag(bucket, keyPath, TAG_SLUG);
      }
    }
  }
}
