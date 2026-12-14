package com.sun.briareus.graphql.services;

import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.sun.briareus.model.BlogPostTypeEntity;
import com.sun.briareus.model.PostEntity;
import com.sun.briareus.repository.PostRepository;
import com.sun.dionysus.service.KeyDetailService;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ReviewKeyTagServiceTest {

  @Mock
  private PostRepository postRepository;

  @Mock
  private KeyDetailService keyDetailService;

  @InjectMocks
  private ReviewKeyTagService service;

  @Test
  void syncForPost_addsTagForEachKey() {
    PostEntity post = reviewPost("dionysus:key:movies/film.mkv", "dionysus:key:movies/other.mkv");
    when(postRepository.findByRemoteObjectsIn(new String[] {"dionysus:key:movies/film.mkv"}))
        .thenReturn(List.of(post));
    when(postRepository.findByRemoteObjectsIn(new String[] {"dionysus:key:movies/other.mkv"}))
        .thenReturn(List.of(post));

    service.syncForPost(post);

    verify(keyDetailService).addTag("movies", "film.mkv", "reviewable-media");
    verify(keyDetailService).addTag("movies", "other.mkv", "reviewable-media");
  }

  @Test
  void syncForTransition_removesTagWhenLastReviewLosesRemoteObject() {
    PostEntity post = reviewPost();
    when(postRepository.findByRemoteObjectsIn(new String[] {"dionysus:key:movies/film.mkv"}))
        .thenReturn(List.of());

    service.syncForTransition(
        true, List.of("dionysus:key:movies/film.mkv"), post);

    verify(keyDetailService).removeTag("movies", "film.mkv", "reviewable-media");
    verify(keyDetailService, never()).addTag("movies", "film.mkv", "reviewable-media");
  }

  @Test
  void syncForTransition_keepsTagWhenAnotherReviewRemains() {
    PostEntity post = reviewPost();
    PostEntity other = reviewPost("dionysus:key:movies/film.mkv");
    when(postRepository.findByRemoteObjectsIn(new String[] {"dionysus:key:movies/film.mkv"}))
        .thenReturn(List.of(other));

    service.syncForTransition(true, List.of("dionysus:key:movies/film.mkv"), post);

    verify(keyDetailService).addTag("movies", "film.mkv", "reviewable-media");
  }

  private PostEntity reviewPost(String... remoteObjects) {
    BlogPostTypeEntity type = new BlogPostTypeEntity();
    type.setName("REVIEW");
    PostEntity post = new PostEntity();
    post.setId(UUID.randomUUID());
    post.setType(type);
    post.setRemoteObject(List.of(remoteObjects));
    return post;
  }
}
