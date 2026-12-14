package com.sun.briareus.graphql.resolvers;
import com.sun.base.audit.annotation.Audited;
import com.netflix.graphql.dgs.DgsComponent;
import com.netflix.graphql.dgs.DgsData;
import com.netflix.graphql.dgs.DgsDataFetchingEnvironment;
import com.sun.base.error.MutationException;
import com.sun.base.nlp.WikipediaService;
import com.sun.base.nlp.WikipediaSummary;
import com.sun.base.nlp.WiktionaryEntry;
import com.sun.base.nlp.WiktionaryService;
import com.sun.base.permify.PermifyClient;
import com.sun.base.permify.PermifyUtil;
import com.sun.base.util.FilterSpec;
import com.sun.base.util.GraphQLSupport;
import com.sun.base.util.PageRequests;
import com.sun.briareus.codegen.types.AddRemoteObjectResponse;
import com.sun.briareus.codegen.types.AttachedText;
import com.sun.briareus.codegen.types.BlogMutations;
import com.sun.briareus.codegen.types.BlogPost;
import com.sun.briareus.codegen.types.BlogPostInput;
import com.sun.briareus.codegen.types.BlogPostType;
import com.sun.briareus.codegen.types.BlogQueries;
import com.sun.briareus.codegen.types.CreateBlogPostResponse;
import com.sun.briareus.codegen.types.CreateBlogPostTypeResponse;
import com.sun.briareus.codegen.types.DeleteBlogPostResponse;
import com.sun.briareus.codegen.types.IngestBlogFromSourceResponse;
import com.sun.briareus.codegen.types.IngestBlogInput;
import com.sun.briareus.codegen.types.PageInfo;
import com.sun.briareus.codegen.types.PagedBlogPosts;
import com.sun.briareus.codegen.types.PaginationInput;
import com.sun.briareus.codegen.types.RemoveRemoteObjectResponse;
import com.sun.briareus.codegen.types.SourceKind;
import com.sun.briareus.codegen.types.UpdateBlogPostResponse;
import com.sun.briareus.graphql.mappers.BlogPostMapper;
import com.sun.briareus.graphql.mappers.BlogPostTypeMapper;
import com.sun.briareus.graphql.services.ReviewKeyTagService;
import com.sun.briareus.model.BlogPostTypeEntity;
import com.sun.briareus.model.PostEntity;
import com.sun.briareus.repository.PostRepository;
import com.sun.briareus.service.BlogPostTypeService;
import com.sun.briareus.service.BriareusService;
import com.sun.gaia.repository.ObjectShareRepository;
import com.sun.gaia.service.UserContextHolder;
import com.sun.hades.model.ReaderTextEntity;
import com.sun.hades.repository.ReaderTextRepository;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import com.sun.base.audit.annotation.NotAudited;
@DgsComponent
public class BlogDataFetcher {

  private static final Logger logger = LoggerFactory.getLogger(BlogDataFetcher.class);

  private final BriareusService briareusService;
  private final BlogPostTypeService blogPostTypeService;
  private final BlogPostMapper blogPostMapper;
  private final BlogPostTypeMapper blogPostTypeMapper;
  private final PermifyClient permifyClient;
  private final ObjectShareRepository objectShareRepository;
  private final WikipediaService wikipediaService;
  private final WiktionaryService wiktionaryService;
  private final ReaderTextRepository readerTextRepository;
  private final PostRepository postRepository;
  private final ReviewKeyTagService reviewKeyTagService;

  public BlogDataFetcher(BriareusService briareusService,
      BlogPostTypeService blogPostTypeService, BlogPostMapper blogPostMapper,
      BlogPostTypeMapper blogPostTypeMapper, PermifyClient permifyClient,
      ObjectShareRepository objectShareRepository, WikipediaService wikipediaService,
      WiktionaryService wiktionaryService, ReaderTextRepository readerTextRepository,
      PostRepository postRepository, ReviewKeyTagService reviewKeyTagService) {
    this.briareusService = briareusService;
    this.blogPostTypeService = blogPostTypeService;
    this.blogPostMapper = blogPostMapper;
    this.blogPostTypeMapper = blogPostTypeMapper;
    this.permifyClient = permifyClient;
    this.objectShareRepository = objectShareRepository;
    this.wikipediaService = wikipediaService;
    this.wiktionaryService = wiktionaryService;
    this.readerTextRepository = readerTextRepository;
    this.postRepository = postRepository;
    this.reviewKeyTagService = reviewKeyTagService;
  }

  /**
   * Provides the blog queries object.
   *
   * @return a new BlogQueries instance
   */
  @NotAudited(reason = "namespace root")
  @DgsData(parentType = "Query", field = "blogQueries")
  public BlogQueries getBlogQueries() {
    return BlogQueries.newBuilder().build();
  }

  /**
   * Retrieves a page of blog posts for the blogsite.
   *
   * @param pagination the pagination and filter input
   * @return the matching page of BlogPost objects
   */
  @Audited(event = "LISTBLOGPOSTS", entity = "BlogPost")
  @DgsData(parentType = "BlogQueries", field = "listBlogPosts")
  @PreAuthorize("@permissions.has('graphql.briareus.listBlogPosts')")
  @Transactional(readOnly = true)
  public PagedBlogPosts listBlogPosts(PaginationInput pagination) {
    logger.info("Retrieving blog posts");

    Pageable pageable = toPageable(pagination, "lastUpdatedAt", Sort.Direction.DESC);
    List<FilterSpec> filters = GraphQLSupport.toFilterSpecs(
        pagination == null ? null : pagination.getFilters(),
        f -> new FilterSpec(f.getField(), f.getOperator().name(), f.getValue()));
    UUID viewer = currentUserId();
    Page<PostEntity> result = briareusService.listPostsPaged(filters, pageable, viewer);
    List<BlogPost> items = result.getContent().stream()
        .map(blogPostMapper::map)
        .toList();

    logger.info("Retrieved {} blog posts", items.size());
    return PagedBlogPosts.newBuilder().items(items).pageInfo(pageInfo(result)).build();
  }

  /**
   * Retrieves a specific blog post by ID.
   *
   * @param id the blog post ID
   * @return the BlogPost object
   */
  @Audited(event = "LOCATEBLOGPOST", entity = "BlogPost")
  @DgsData(parentType = "BlogQueries", field = "locateBlogPost")
  @PreAuthorize("@permissions.has('graphql.briareus.locateBlogPost')")
  @Transactional(readOnly = true)
  public BlogPost locateBlogPost(String id) {
    logger.info("Retrieving blog post by ID: {}", id);

    PostEntity postEntity = briareusService.locatePost(UUID.fromString(id))
        .orElseThrow(() -> new RuntimeException("Blog post not found with id: " + id));
    if (!canView(postEntity)) {
      throw new RuntimeException("Not authorized to view blog post: " + id);
    }

    BlogPost blogPost = blogPostMapper.map(postEntity);

    logger.info("Retrieved blog post {} with id {}", blogPost.getTitle(), blogPost.getId());
    return blogPost;
  }

  /**
   * Retrieves blog posts that reference any of the given remote-object ids.
   *
   * @param ids the remote-object ids to match
   * @return a list of BlogPost objects
   */
  @Audited(event = "LISTBYREMOTEOBJECTS", entity = "ByRemoteObject")
  @DgsData(parentType = "BlogQueries", field = "listByRemoteObjects")
  @PreAuthorize("@permissions.has('graphql.briareus.listByRemoteObjects')")
  @Transactional(readOnly = true)
  public List<BlogPost> listByRemoteObjects(List<String> ids) {
    logger.info("Retrieving blog posts by remote object ids: {}", ids);

    UUID viewer = currentUserId();
    List<PostEntity> postEntities = briareusService.listByRemoteObjects(ids, viewer);
    List<BlogPost> blogPosts = postEntities.stream()
        .map(blogPostMapper::map)
        .collect(Collectors.toList());

    logger.info("Retrieved {} blog posts matching remote object ids", blogPosts.size());
    return blogPosts;
  }

  /**
   * Lists every blog post type.
   *
   * @return the post types
   */
  @Audited(event = "BLOGPOSTTYPES")
  @DgsData(parentType = "BlogQueries", field = "blogPostTypes")
  @PreAuthorize("@permissions.has('graphql.briareus.blogPostTypes')")
  @Transactional(readOnly = true)
  public List<BlogPostType> blogPostTypes() {
    logger.info("Retrieving blog post types");
    return blogPostTypeMapper.map(blogPostTypeService.findAll());
  }

  /**
   * Provides the blog mutations object.
   *
   * @return a new BlogMutations instance
   */
  @NotAudited(reason = "namespace root")
  @DgsData(parentType = "Mutation", field = "blogMutations")
  public BlogMutations getBlogMutations() {
    return BlogMutations.newBuilder().build();
  }

  /**
   * Creates a new blog post.
   *
   * @param title the title of the blog post
   * @param input the input data for the blog post
   * @return the created blog post
   */
  @Audited(event = "CREATEBLOGPOST", entity = "BlogPost")
  @DgsData(parentType = "BlogMutations", field = "createBlogPost")
  @PreAuthorize("@permissions.has('graphql.briareus.createBlogPost')")
  @Transactional
  public CreateBlogPostResponse createBlogPost(String title, BlogPostInput input) {
    logger.info("Creating blog post with title: {}", title);

    if (title == null || title.isBlank()) {
      throw new IllegalArgumentException("Title is required");
    }
    validateParent(input.getParentId());
    PostEntity postEntity = blogPostMapper.mapInput(title, input);
    PostEntity savedEntity = briareusService.save(postEntity);
    writeOwnerTuple(savedEntity.getId());
    reviewKeyTagService.syncForPost(savedEntity);

    logger.info("Successfully created blog post with id: {}", savedEntity.getId());
    return CreateBlogPostResponse.newBuilder()
        .message("createBlogPost succeeded")
        .post(blogPostMapper.map(savedEntity))
        .build();
  }

  /**
   * Updates an existing blog post.
   *
   * @param id the post id
   * @param input the update input
   * @return the updated blog post
   */
  @Audited(event = "UPDATEBLOGPOST", entity = "BlogPost")
  @DgsData(parentType = "BlogMutations", field = "updateBlogPost")
  @PreAuthorize("@permissions.has('graphql.briareus.updateBlogPost')")
  @Transactional
  public UpdateBlogPostResponse updateBlogPost(String id, BlogPostInput input) {
    logger.info("Updating blog post with id: {}", id);

    UUID postId = UUID.fromString(id);
    PostEntity post = briareusService.locatePost(postId)
        .orElseThrow(() -> new IllegalArgumentException("Post not found: " + id));
    if (!canEdit(post)) {
      throw new IllegalArgumentException("Not authorized to edit post: " + id);
    }
    boolean wasReview = reviewKeyTagService.isReview(post);
    List<String> previousRemoteObjects = post.getRemoteObject() == null
        ? List.of()
        : new ArrayList<>(post.getRemoteObject());
    blogPostMapper.update(post, input);
    PostEntity saved = briareusService.save(post);
    reviewKeyTagService.syncForTransition(wasReview, previousRemoteObjects, saved);

    logger.info("Successfully updated blog post with id: {}", saved.getId());
    return UpdateBlogPostResponse.newBuilder()
        .message("updateBlogPost succeeded")
        .post(blogPostMapper.map(saved))
        .build();
  }

  /**
   * Creates a blog post type with a unique name.
   *
   * @param name the type name
   * @param description an optional description
   * @return the created blog post type
   */
  @Audited(event = "CREATEBLOGPOSTTYPE", entity = "BlogPostType")
  @DgsData(parentType = "BlogMutations", field = "createBlogPostType")
  @PreAuthorize("@permissions.has('graphql.briareus.createBlogPostType')")
  @Transactional
  public CreateBlogPostTypeResponse createBlogPostType(String name, String description) {
    logger.info("Creating blog post type: {}", name);

    if (name == null || name.isBlank()) {
      throw new MutationException("Blog post type name is required");
    }
    if (blogPostTypeService.findByName(name).isPresent()) {
      throw new MutationException("Blog post type already exists: " + name);
    }

    BlogPostTypeEntity entity = new BlogPostTypeEntity();
    entity.setName(name);
    entity.setDescription(description);
    BlogPostTypeEntity saved = blogPostTypeService.save(entity);

    logger.info("Created blog post type {} with id {}", name, saved.getId());
    return CreateBlogPostTypeResponse.newBuilder()
        .message("Blog post type created")
        .type(blogPostTypeMapper.map(saved))
        .build();
  }

  /**
   * Lists children of a parent post with pagination.
   *
   * @param parentId the parent post id
   * @param pagination the pagination input
   * @return the matching page
   */
  @Audited(event = "CHILDREN")
  @DgsData(parentType = "BlogQueries", field = "children")
  @PreAuthorize("@permissions.has('graphql.briareus.children')")
  @Transactional(readOnly = true)
  public PagedBlogPosts children(String parentId, PaginationInput pagination) {
    logger.info("Retrieving children for parentId: {}", parentId);

    PostEntity parent = briareusService.locatePost(UUID.fromString(parentId)).orElse(null);
    if (parent != null && !canView(parent)) {
      throw new RuntimeException("Not authorized to view parent post: " + parentId);
    }
    Pageable pageable = toPageable(pagination, "lastUpdatedAt", Sort.Direction.DESC);
    UUID viewer = currentUserId();
    Page<PostEntity> result = briareusService.children(UUID.fromString(parentId), pageable, viewer);
    List<BlogPost> items = result.getContent().stream()
        .map(blogPostMapper::map)
        .toList();

    logger.info("Retrieved {} children for parentId: {}", items.size(), parentId);
    return PagedBlogPosts.newBuilder().items(items).pageInfo(pageInfo(result)).build();
  }

  /**
   * Resolves the parent of a blog post.
   *
   * @param env the data-fetching environment
   * @return the parent post or null
   */
  @NotAudited(reason = "field resolver")
  @DgsData(parentType = "BlogPost", field = "parent")
  public BlogPost parent(DgsDataFetchingEnvironment env) {
    BlogPost source = env.getSource();
    if (source == null || source.getParentId() == null) {
      return null;
    }
    try {
      return locateBlogPost(source.getParentId());
    } catch (Exception e) {
      return null;
    }
  }

  /**
   * Resolves attached reader texts for a blog post.
   *
   * @param env the data-fetching environment
   * @return the attached texts
   */
  @NotAudited(reason = "field resolver")
  @DgsData(parentType = "BlogPost", field = "attachedTexts")
  @PreAuthorize("@permissions.has('graphql.briareus.attachedTexts')")
  @Transactional(readOnly = true)
  public List<AttachedText> attachedTexts(DgsDataFetchingEnvironment env) {
    BlogPost source = env.getSource();
    if (source == null || source.getId() == null) {
      return List.of();
    }
    UUID pid;
    try {
      pid = UUID.fromString(source.getId());
    } catch (IllegalArgumentException e) {
      return List.of();
    }
    PostEntity post = briareusService.locatePost(pid).orElse(null);
    if (post == null || post.getRemoteObject() == null) {
      return List.of();
    }
    List<String> rawIds = post.getRemoteObject().stream()
        .filter(v -> v.startsWith("hades:text:"))
        .map(v -> v.replace("hades:text:", "").toLowerCase().trim())
        .toList();
    List<UUID> uuids = rawIds.stream()
        .map(v -> {
          try {
            return UUID.fromString(v);
          } catch (Exception e) {
            return null;
          }
        })
        .filter(Objects::nonNull)
        .toList();
    if (uuids.isEmpty()) {
      return List.of();
    }
    List<ReaderTextEntity> entities = readerTextRepository.findAllById(uuids);
    Map<UUID, ReaderTextEntity> byId = entities.stream()
        .collect(Collectors.toMap(ReaderTextEntity::getId, Function.identity()));
    return uuids.stream()
        .map(byId::get)
        .filter(Objects::nonNull)
        .filter(e -> e.getStatus().name().equals("ACTIVE"))
        .map(this::mapAttachedText)
        .toList();
  }

  /**
   * Appends a remote-object edge to a post.
   *
   * @param postId the post id
   * @param target the remote-object string
   * @return the updated blog post
   */
  @Audited(event = "ADDREMOTEOBJECT", entity = "RemoteObject")
  @DgsData(parentType = "BlogMutations", field = "addRemoteObject")
  @PreAuthorize("@permissions.has('graphql.briareus.addRemoteObject')")
  @Transactional
  public AddRemoteObjectResponse addRemoteObject(String postId, String target) {
    logger.info("Adding remote object {} to post {}", target, postId);

    if (target == null || target.isBlank()) {
      throw new MutationException("Target is required");
    }
    PostEntity post = briareusService.locatePost(UUID.fromString(postId))
        .orElse(null);
    if (post == null) {
      throw new MutationException("Blog post not found: " + postId);
    }
    if (!canEdit(post)) {
      throw new MutationException("Not authorized to edit blog post: " + postId);
    }
    boolean wasReview = reviewKeyTagService.isReview(post);
    List<String> previousRemoteObjects = post.getRemoteObject() == null
        ? List.of()
        : new ArrayList<>(post.getRemoteObject());
    List<String> remoteObjects = new ArrayList<>(previousRemoteObjects);
    if (!remoteObjects.contains(target)) {
      remoteObjects.add(target);
      post.setRemoteObject(remoteObjects);
      PostEntity saved = briareusService.save(post);
      reviewKeyTagService.syncForTransition(wasReview, previousRemoteObjects, saved);
    }
    logger.info("Added remote object {} to post {}", target, postId);
    return AddRemoteObjectResponse.newBuilder()
        .message("Remote object added")
        .post(blogPostMapper.map(post))
        .build();
  }

  /**
   * Removes a remote-object edge from a post.
   *
   * @param postId the post id
   * @param target the remote-object string
   * @return the updated blog post
   */
  @Audited(event = "REMOVEREMOTEOBJECT", entity = "RemoteObject")
  @DgsData(parentType = "BlogMutations", field = "removeRemoteObject")
  @PreAuthorize("@permissions.has('graphql.briareus.removeRemoteObject')")
  @Transactional
  public RemoveRemoteObjectResponse removeRemoteObject(String postId, String target) {
    logger.info("Removing remote object {} from post {}", target, postId);

    if (target == null || target.isBlank()) {
      throw new MutationException("Target is required");
    }
    PostEntity post = briareusService.locatePost(UUID.fromString(postId))
        .orElse(null);
    if (post == null) {
      throw new MutationException("Blog post not found: " + postId);
    }
    if (!canEdit(post)) {
      throw new MutationException("Not authorized to edit blog post: " + postId);
    }
    boolean wasReview = reviewKeyTagService.isReview(post);
    List<String> previousRemoteObjects = post.getRemoteObject() == null
        ? List.of()
        : new ArrayList<>(post.getRemoteObject());
    List<String> remoteObjects = new ArrayList<>(previousRemoteObjects);
    if (remoteObjects.remove(target)) {
      post.setRemoteObject(remoteObjects);
      PostEntity saved = briareusService.save(post);
      reviewKeyTagService.syncForTransition(wasReview, previousRemoteObjects, saved);
    }
    logger.info("Removed remote object {} from post {}", target, postId);
    return RemoveRemoteObjectResponse.newBuilder()
        .message("Remote object removed")
        .post(blogPostMapper.map(post))
        .build();
  }

  /**
   * Ingests a blog from a source.
   *
   * @param input the ingest input
   * @return the ingested blog post
   */
  @Audited(event = "INGESTBLOGFROMSOURCE", entity = "BlogFromSource")
  @DgsData(parentType = "BlogMutations", field = "ingestBlogFromSource")
  @PreAuthorize("@permissions.has('graphql.briareus.ingestBlogFromSource')")
  @Transactional
  public IngestBlogFromSourceResponse ingestBlogFromSource(IngestBlogInput input) {
    logger.info("Ingesting blog from source");

    if (input == null) {
      throw new IllegalArgumentException("Input is required");
    }
    String title = input.getTitle();
    String typeName = input.getTypeName();
    SourceKind sourceKind = input.getSourceKind();
    String sourceId = input.getSourceId();
    if (title == null || title.isBlank()) {
      throw new IllegalArgumentException("Title is required");
    }
    if (typeName == null || typeName.isBlank()) {
      throw new IllegalArgumentException("Type name is required");
    }
    if (sourceKind == null) {
      throw new IllegalArgumentException("Source kind is required");
    }
    if (sourceId == null || sourceId.isBlank()) {
      throw new IllegalArgumentException("Source id is required");
    }
    UUID viewer = requireUser();
    BlogPostTypeEntity type = blogPostTypeService
        .findByName(typeName)
        .orElseThrow(() -> new IllegalArgumentException("Unknown type: " + typeName));
    String norm = sourceId.toLowerCase().trim();
    String summary;
    String sourceUrl;
    List<String> edges = new ArrayList<>();
    if (sourceKind == SourceKind.WIKIPEDIA) {
      WikipediaSummary s = wikipediaService.summary(norm);
      if (s == null || s.extract() == null || s.extract().isBlank()) {
        throw new IllegalArgumentException("not_found");
      }
      summary = s.extract();
      sourceUrl = s.pageUrl();
      if (sourceUrl == null || sourceUrl.isBlank()) {
        sourceUrl = "https://en.wikipedia.org/wiki/" + norm;
      }
      edges.add("source:wikipedia:" + norm);
      edges.add("wikipedia:page:" + norm);
    } else if (sourceKind == SourceKind.WIKTIONARY) {
      WiktionaryEntry e = wiktionaryService.define(norm);
      if (e == null || e.definitions().isEmpty()) {
        throw new IllegalArgumentException("not_found");
      }
      summary = String.join("\n\n", e.definitions());
      sourceUrl = e.sourceUrl();
      if (sourceUrl == null || sourceUrl.isBlank()) {
        sourceUrl = "https://en.wiktionary.org/wiki/" + norm;
      }
      edges.add("source:wiktionary:" + norm);
    } else {
      throw new IllegalArgumentException("Unsupported sourceKind");
    }
    PostEntity post = new PostEntity();
    post.setTitle(title.trim());
    post.setContent(summary + "\n\nSource: " + sourceUrl);
    post.setType(type);
    post.setLanguage("en");
    post.setTags(List.of(sourceKind.name().toLowerCase(), "ingested"));
    post.setRemoteObject(edges);
    UUID parentId = validateParent(input.getParentId());
    if (parentId != null) {
      post.setParentId(parentId);
    }
    PostEntity saved = briareusService.save(post);
    writeOwnerTuple(saved.getId());

    logger.info("Successfully ingested blog with id: {}", saved.getId());
    return IngestBlogFromSourceResponse.newBuilder()
        .message("ingestBlogFromSource succeeded")
        .post(blogPostMapper.map(saved))
        .build();
  }

  /**
   * Deletes a blog post and its children, owner only.
   *
   * @param id the post id
   * @return the deleted post id
   */
  @Audited(event = "DELETEBLOGPOST", entity = "BlogPost")
  @DgsData(parentType = "BlogMutations", field = "deleteBlogPost")
  @PreAuthorize("@permissions.has('graphql.briareus.deleteBlogPost')")
  @Transactional
  public DeleteBlogPostResponse deleteBlogPost(String id) {
    logger.info("Deleting blog post with id: {}", id);

    UUID postId = UUID.fromString(id);
    PostEntity post = briareusService.locatePost(postId)
        .orElseThrow(() -> new IllegalArgumentException("Post not found: " + id));
    if (!canEdit(post)) {
      throw new IllegalArgumentException("Not authorized to delete post: " + id);
    }
    List<String> deletedReviewObjects = new ArrayList<>();
    collectReviewRemoteObjects(post, deletedReviewObjects);
    deleteWithChildren(postId);
    reviewKeyTagService.syncAfterDelete(deletedReviewObjects);

    logger.info("Successfully deleted blog post with id: {}", postId);
    return DeleteBlogPostResponse.newBuilder()
        .message("deleteBlogPost succeeded")
        .id(postId.toString())
        .build();
  }

  /**
   * Maps a reader text entity to attached text.
   */
  private AttachedText mapAttachedText(ReaderTextEntity entity) {
    return AttachedText.newBuilder()
        .id(entity.getId().toString())
        .title(entity.getTitle())
        .language(entity.getLanguage())
        .level(entity.getLevel().name())
        .status(entity.getStatus().name())
        .build();
  }

  /**
   * Returns the current authenticated user id, or null when unauthenticated.
   *
   * @return the viewer id
   */
  private UUID currentUserId() {
    return UserContextHolder.getUserId();
  }

  /**
   * Checks whether the current viewer may view the post.
   *
   * @param post the post
   * @return true when visible
   */
  private boolean canView(PostEntity post) {
    if (post.getType() != null) {
      String typeName = post.getType().getName();
      if ("BOT_FAQ".equals(typeName) || "BOT_HELP".equals(typeName)) {
        return true;
      }
    }
    UUID viewer = currentUserId();
    if (viewer != null && post.getCreatedBy() != null && post.getCreatedBy().equals(viewer)) {
      return true;
    }
    if (viewer == null) {
      return false;
    }
    return objectShareRepository.isVisibleToViewer("briareus_post", post.getId(), viewer);
  }

  /**
   * Checks whether the current viewer may edit the post.
   *
   * @param post the post
   * @return true when editable
   */
  private boolean canEdit(PostEntity post) {
    UUID viewer = currentUserId();
    return viewer != null && post.getCreatedBy() != null && post.getCreatedBy().equals(viewer);
  }

  /**
   * Recursively deletes a post and its children.
   *
   * @param postId the root id
   */
  private void deleteWithChildren(UUID postId) {
    List<PostEntity> children = postRepository.findByParentId(postId);
    for (PostEntity child : children) {
      deleteWithChildren(child.getId());
    }
    briareusService.deleteById(postId);
  }

  /**
   * Collects remote objects from review posts in a subtree.
   *
   * @param post the root post
   * @param out collected remote objects
   */
  private void collectReviewRemoteObjects(PostEntity post, List<String> out) {
    if (reviewKeyTagService.isReview(post) && post.getRemoteObject() != null) {
      out.addAll(post.getRemoteObject());
    }
    if (post.getId() == null) {
      return;
    }
    for (PostEntity child : postRepository.findByParentId(post.getId())) {
      collectReviewRemoteObjects(child, out);
    }
  }

  /**
   * Writes owner tuple for a newly created post.
   *
   * @param postId the post id
   */
  private void writeOwnerTuple(UUID postId) {
    UUID viewer = currentUserId();
    if (viewer == null) {
      return;
    }
    try {
      permifyClient.writeTuple(
          PermifyUtil.object("briareus_post", postId), "owner", PermifyUtil.userSubject(viewer));
    } catch (Exception e) {
      logger.warn("Permify write owner failed for {}", postId, e);
    }
  }

  /**
   * Returns the current user or throws if unauthenticated.
   */
  private UUID requireUser() {
    UUID viewer = currentUserId();
    if (viewer == null) {
      throw new IllegalArgumentException("Authentication required");
    }
    return viewer;
  }

  /**
   * Validates parent existence and visibility, returning its UUID or null.
   */
  private UUID validateParent(String parentIdStr) {
    if (parentIdStr == null || parentIdStr.isBlank()) {
      return null;
    }
    UUID parentId = UUID.fromString(parentIdStr);
    PostEntity parent = briareusService.locatePost(parentId).orElse(null);
    if (parent == null) {
      throw new IllegalArgumentException("Parent post not found: " + parentIdStr);
    }
    if (!canView(parent)) {
      throw new IllegalArgumentException("Not authorized to create child under parent: " + parentIdStr);
    }
    return parentId;
  }

  /**
   * Builds a pageable from the pagination input.
   *
   * @param pagination the pagination input
   * @param defaultSortBy the fallback sort property
   * @param defaultDir the fallback sort direction
   * @return the pageable
   */
  private Pageable toPageable(PaginationInput pagination, String defaultSortBy,
      Sort.Direction defaultDir) {
    if (pagination == null) {
      return PageRequests.of(null, null, null, null, defaultSortBy, defaultDir);
    }
    if (pagination.getSorts() != null && !pagination.getSorts().isEmpty()) {
      List<Sort.Order> orders = pagination.getSorts().stream()
          .map(s -> new Sort.Order(Sort.Direction.valueOf(s.getDir().name()), s.getField()))
          .toList();
      return PageRequests.of(pagination.getPage(), pagination.getSize(), orders, defaultSortBy,
          defaultDir);
    }
    return PageRequests.of(pagination.getPage(), pagination.getSize(), pagination.getSortBy(),
        pagination.getSortDir() == null ? null : pagination.getSortDir().name(),
        defaultSortBy, defaultDir);
  }

  /**
   * Builds page metadata from a Spring data page.
   *
   * @param result the data page
   * @return the GraphQL PageInfo
   */
  private PageInfo pageInfo(Page<?> result) {
    return PageInfo.newBuilder()
        .page(result.getNumber())
        .size(result.getSize())
        .totalPages(result.getTotalPages())
        .totalCount((int) result.getTotalElements())
        .hasNextPage(result.hasNext())
        .hasPreviousPage(result.hasPrevious())
        .build();
  }
}
