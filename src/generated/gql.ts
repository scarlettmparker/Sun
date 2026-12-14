/* eslint-disable */
import * as types from './graphql';
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "mutation addRemoteObject($postId: ID!, $target: String!) {\n  blogMutations {\n    addRemoteObject(postId: $postId, target: $target) {\n      message\n      post {\n        id\n        title\n        content\n        tags\n        remoteObject\n        language\n        parentId\n        type {\n          id\n          name\n        }\n        createdAt\n        updatedAt\n      }\n    }\n  }\n}": typeof types.AddRemoteObjectDocument,
    "query blogDetail($id: ID!) {\n  blogQueries {\n    blogDetail(id: $id) {\n      post {\n        id\n        title\n        content\n        tags\n        remoteObject\n        language\n        parentId\n        parent {\n          id\n          title\n          parent {\n            id\n            title\n          }\n        }\n        type {\n          id\n          name\n        }\n        attachedTexts {\n          id\n          title\n          language\n          level\n          status\n        }\n        createdAt\n        updatedAt\n      }\n      propertySet {\n        entryName\n        values\n        schema {\n          id\n          name\n          ownerKey\n          properties\n        }\n      }\n      linkedPosts {\n        id\n        title\n        type {\n          id\n          name\n        }\n      }\n    }\n  }\n}": typeof types.BlogDetailDocument,
    "query blogPostTypes {\n  blogQueries {\n    blogPostTypes {\n      id\n      name\n      description\n    }\n  }\n}": typeof types.BlogPostTypesDocument,
    "query children($parentId: ID!, $pagination: PaginationInput) {\n  blogQueries {\n    children(parentId: $parentId, pagination: $pagination) {\n      items {\n        id\n        title\n        content\n        tags\n        remoteObject\n        language\n        parentId\n        type {\n          id\n          name\n        }\n        createdAt\n        updatedAt\n      }\n      pageInfo {\n        page\n        size\n        totalPages\n        totalCount\n        hasNextPage\n        hasPreviousPage\n      }\n    }\n  }\n}": typeof types.ChildrenDocument,
    "mutation createBlogPost($title: String!, $input: BlogPostInput!) {\n  blogMutations {\n    createBlogPost(title: $title, input: $input) {\n      message\n      post {\n        id\n      }\n    }\n  }\n}": typeof types.CreateBlogPostDocument,
    "mutation deleteBlogPost($id: ID!) {\n  blogMutations {\n    deleteBlogPost(id: $id) {\n      message\n      id\n    }\n  }\n}": typeof types.DeleteBlogPostDocument,
    "mutation ingestBlogFromSource($input: IngestBlogInput!) {\n  blogMutations {\n    ingestBlogFromSource(input: $input) {\n      message\n      post {\n        id\n      }\n    }\n  }\n}": typeof types.IngestBlogFromSourceDocument,
    "query listBlogPosts($pagination: PaginationInput) {\n  blogQueries {\n    listBlogPosts(pagination: $pagination) {\n      items {\n        id\n        title\n        content\n        tags\n        remoteObject\n        language\n        parentId\n        type {\n          id\n          name\n        }\n        createdAt\n        updatedAt\n      }\n      pageInfo {\n        page\n        size\n        totalPages\n        totalCount\n        hasNextPage\n        hasPreviousPage\n      }\n    }\n  }\n}": typeof types.ListBlogPostsDocument,
    "query listBlogPostsByRemoteObjects($ids: [String!]!) {\n  blogQueries {\n    listByRemoteObjects(ids: $ids) {\n      id\n      title\n      type {\n        id\n        name\n      }\n    }\n  }\n}": typeof types.ListBlogPostsByRemoteObjectsDocument,
    "query locateBlogPost($id: ID!) {\n  blogQueries {\n    locateBlogPost(id: $id) {\n      id\n      title\n      content\n      tags\n      remoteObject\n      language\n      parentId\n      parent {\n        id\n        title\n        parent {\n          id\n          title\n        }\n      }\n      type {\n        id\n        name\n      }\n      attachedTexts {\n        id\n        title\n        language\n        level\n        status\n      }\n      createdAt\n      updatedAt\n    }\n  }\n}": typeof types.LocateBlogPostDocument,
    "mutation removeRemoteObject($postId: ID!, $target: String!) {\n  blogMutations {\n    removeRemoteObject(postId: $postId, target: $target) {\n      message\n      post {\n        id\n        title\n        content\n        tags\n        remoteObject\n        language\n        parentId\n        type {\n          id\n          name\n        }\n        createdAt\n        updatedAt\n      }\n    }\n  }\n}": typeof types.RemoveRemoteObjectDocument,
    "mutation updateBlogPost($id: ID!, $input: BlogPostInput!) {\n  blogMutations {\n    updateBlogPost(id: $id, input: $input) {\n      message\n      post {\n        id\n        title\n        content\n        tags\n        remoteObject\n        language\n        parentId\n        type {\n          id\n          name\n        }\n        createdAt\n        updatedAt\n      }\n    }\n  }\n}": typeof types.UpdateBlogPostDocument,
    "mutation getPresignedDownloadUrl($input: BucketKeyInput!) {\n  filestoreMutations {\n    getPresignedDownloadUrl(input: $input) {\n      message\n      url\n    }\n  }\n}": typeof types.GetPresignedDownloadUrlDocument,
    "mutation Login($input: LoginInput!) {\n  gaiaMutations {\n    login(input: $input) {\n      token\n    }\n  }\n}": typeof types.LoginDocument,
    "mutation logout {\n  gaiaMutations {\n    logout {\n      message\n    }\n  }\n}": typeof types.LogoutDocument,
    "query me {\n  gaiaQueries {\n    me {\n      id\n      username\n      personId\n      status\n      createdAt\n      updatedAt\n    }\n  }\n}": typeof types.MeDocument,
    "query myRoles {\n  gaiaQueries {\n    myRoles\n  }\n}": typeof types.MyRolesDocument,
    "query propertySet($ownerKey: String!, $name: String!) {\n  gaiaQueries {\n    propertySet(ownerKey: $ownerKey, name: $name)\n  }\n}": typeof types.PropertySetDocument,
    "mutation createGalleryItem($input: GalleryItemInput!) {\n  galleryMutations {\n    create(input: $input) {\n      message\n      item {\n        id\n        title\n        description\n        content\n        imagePath\n        remoteObject\n        createdAt\n        updatedAt\n      }\n    }\n  }\n}": typeof types.CreateGalleryItemDocument,
    "query listGalleryItems {\n  galleryQueries {\n    list {\n      id\n      title\n      description\n      content\n      imagePath\n      remoteObject\n      createdAt\n      updatedAt\n    }\n  }\n}": typeof types.ListGalleryItemsDocument,
    "query listGalleryItemsByRemoteObjects($ids: [String!]!) {\n  galleryQueries {\n    listByRemoteObjects(ids: $ids) {\n      id\n      title\n      imagePath\n    }\n  }\n}": typeof types.ListGalleryItemsByRemoteObjectsDocument,
    "query locateGalleryItem($id: ID!) {\n  galleryQueries {\n    locate(id: $id) {\n      id\n      title\n      description\n      content\n      imagePath\n      remoteObject\n      createdAt\n      updatedAt\n    }\n  }\n}": typeof types.LocateGalleryItemDocument,
    "query hadesTexts($pagination: PaginationInput) {\n  hadesQueries {\n    texts(pagination: $pagination) {\n      items {\n        id\n        title\n        language\n        level\n      }\n      pageInfo {\n        page\n        size\n        totalPages\n        totalCount\n        hasNextPage\n        hasPreviousPage\n      }\n    }\n  }\n}": typeof types.HadesTextsDocument,
    "query locateReaderTexts($ids: [ID!]!) {\n  hadesQueries {\n    locateReaderTexts(ids: $ids) {\n      id\n      title\n      language\n      level\n      status\n    }\n  }\n}": typeof types.LocateReaderTextsDocument,
    "query hubRegistry {\n  gaiaQueries {\n    hubRegistry {\n      mode\n      apps {\n        key\n        name\n        dir\n        devPort\n        prodPort\n        url\n        description\n        enabled\n        self\n      }\n    }\n  }\n}": typeof types.HubRegistryDocument,
    "mutation saveRegistry($input: HubRegistryInput!) {\n  gaiaMutations {\n    saveRegistry(input: $input) {\n      message\n      registry {\n        mode\n        apps {\n          key\n          name\n          dir\n          devPort\n          prodPort\n          url\n          description\n          enabled\n          self\n        }\n      }\n    }\n  }\n}": typeof types.SaveRegistryDocument,
    "query listAnswersByRemoteObject($remoteObject: String!, $pagination: PaginationInput) {\n  questionQueries {\n    listAnswersByRemoteObject(remoteObject: $remoteObject, pagination: $pagination) {\n      items {\n        id\n        questionId\n        myAnswer\n        correct\n        correctAnswer\n        createdAt\n      }\n      pageInfo {\n        page\n        size\n        totalPages\n        totalCount\n        hasNextPage\n        hasPreviousPage\n      }\n    }\n  }\n}": typeof types.ListAnswersByRemoteObjectDocument,
    "query listQuestions($remoteObject: String, $pagination: PaginationInput) {\n  questionQueries {\n    listQuestions(remoteObject: $remoteObject, pagination: $pagination) {\n      items {\n        id\n        type\n        stem\n        answer\n        explanation\n        options\n        remoteObject\n        createdAt\n      }\n      pageInfo {\n        page\n        size\n        totalPages\n        totalCount\n        hasNextPage\n        hasPreviousPage\n      }\n    }\n  }\n}": typeof types.ListQuestionsDocument,
    "mutation submitAnswer($questionId: ID!, $input: AnswerInput!) {\n  questionMutations {\n    submitAnswer(questionId: $questionId, input: $input) {\n      message\n      answer {\n        id\n        questionId\n        myAnswer\n        correct\n        correctAnswer\n        createdAt\n      }\n    }\n  }\n}": typeof types.SubmitAnswerDocument,
    "query listSongs {\n  stemPlayerQueries {\n    list {\n      id\n      name\n    }\n  }\n}": typeof types.ListSongsDocument,
    "query locateSong($id: ID!) {\n  stemPlayerQueries {\n    locate(id: $id) {\n      name\n      path\n      stems {\n        path\n        name\n      }\n    }\n  }\n}": typeof types.LocateSongDocument,
    "query wikipediaPage($title: String!) {\n  wikiQueries {\n    wikipediaPage(title: $title)\n  }\n}": typeof types.WikipediaPageDocument,
    "query wikipediaRelatedTopics($title: String!) {\n  wikiQueries {\n    wikipediaRelatedTopics(title: $title) {\n      title\n      pageUrl\n      extract\n    }\n  }\n}": typeof types.WikipediaRelatedTopicsDocument,
    "query wikipediaSearch($query: String!) {\n  wikiQueries {\n    wikipediaSearch(query: $query) {\n      title\n      extract\n      pageUrl\n      thumbnailUrl\n    }\n  }\n}": typeof types.WikipediaSearchDocument,
    "query wikipediaSummary($title: String!) {\n  wikiQueries {\n    wikipediaSummary(title: $title) {\n      title\n      extract\n      pageUrl\n      thumbnailUrl\n    }\n  }\n}": typeof types.WikipediaSummaryDocument,
    "query wiktionaryEntry($word: String!) {\n  wikiQueries {\n    wiktionaryEntry(word: $word) {\n      word\n      definitions\n      sourceUrl\n    }\n  }\n}": typeof types.WiktionaryEntryDocument,
};
const documents: Documents = {
    "mutation addRemoteObject($postId: ID!, $target: String!) {\n  blogMutations {\n    addRemoteObject(postId: $postId, target: $target) {\n      message\n      post {\n        id\n        title\n        content\n        tags\n        remoteObject\n        language\n        parentId\n        type {\n          id\n          name\n        }\n        createdAt\n        updatedAt\n      }\n    }\n  }\n}": types.AddRemoteObjectDocument,
    "query blogDetail($id: ID!) {\n  blogQueries {\n    blogDetail(id: $id) {\n      post {\n        id\n        title\n        content\n        tags\n        remoteObject\n        language\n        parentId\n        parent {\n          id\n          title\n          parent {\n            id\n            title\n          }\n        }\n        type {\n          id\n          name\n        }\n        attachedTexts {\n          id\n          title\n          language\n          level\n          status\n        }\n        createdAt\n        updatedAt\n      }\n      propertySet {\n        entryName\n        values\n        schema {\n          id\n          name\n          ownerKey\n          properties\n        }\n      }\n      linkedPosts {\n        id\n        title\n        type {\n          id\n          name\n        }\n      }\n    }\n  }\n}": types.BlogDetailDocument,
    "query blogPostTypes {\n  blogQueries {\n    blogPostTypes {\n      id\n      name\n      description\n    }\n  }\n}": types.BlogPostTypesDocument,
    "query children($parentId: ID!, $pagination: PaginationInput) {\n  blogQueries {\n    children(parentId: $parentId, pagination: $pagination) {\n      items {\n        id\n        title\n        content\n        tags\n        remoteObject\n        language\n        parentId\n        type {\n          id\n          name\n        }\n        createdAt\n        updatedAt\n      }\n      pageInfo {\n        page\n        size\n        totalPages\n        totalCount\n        hasNextPage\n        hasPreviousPage\n      }\n    }\n  }\n}": types.ChildrenDocument,
    "mutation createBlogPost($title: String!, $input: BlogPostInput!) {\n  blogMutations {\n    createBlogPost(title: $title, input: $input) {\n      message\n      post {\n        id\n      }\n    }\n  }\n}": types.CreateBlogPostDocument,
    "mutation deleteBlogPost($id: ID!) {\n  blogMutations {\n    deleteBlogPost(id: $id) {\n      message\n      id\n    }\n  }\n}": types.DeleteBlogPostDocument,
    "mutation ingestBlogFromSource($input: IngestBlogInput!) {\n  blogMutations {\n    ingestBlogFromSource(input: $input) {\n      message\n      post {\n        id\n      }\n    }\n  }\n}": types.IngestBlogFromSourceDocument,
    "query listBlogPosts($pagination: PaginationInput) {\n  blogQueries {\n    listBlogPosts(pagination: $pagination) {\n      items {\n        id\n        title\n        content\n        tags\n        remoteObject\n        language\n        parentId\n        type {\n          id\n          name\n        }\n        createdAt\n        updatedAt\n      }\n      pageInfo {\n        page\n        size\n        totalPages\n        totalCount\n        hasNextPage\n        hasPreviousPage\n      }\n    }\n  }\n}": types.ListBlogPostsDocument,
    "query listBlogPostsByRemoteObjects($ids: [String!]!) {\n  blogQueries {\n    listByRemoteObjects(ids: $ids) {\n      id\n      title\n      type {\n        id\n        name\n      }\n    }\n  }\n}": types.ListBlogPostsByRemoteObjectsDocument,
    "query locateBlogPost($id: ID!) {\n  blogQueries {\n    locateBlogPost(id: $id) {\n      id\n      title\n      content\n      tags\n      remoteObject\n      language\n      parentId\n      parent {\n        id\n        title\n        parent {\n          id\n          title\n        }\n      }\n      type {\n        id\n        name\n      }\n      attachedTexts {\n        id\n        title\n        language\n        level\n        status\n      }\n      createdAt\n      updatedAt\n    }\n  }\n}": types.LocateBlogPostDocument,
    "mutation removeRemoteObject($postId: ID!, $target: String!) {\n  blogMutations {\n    removeRemoteObject(postId: $postId, target: $target) {\n      message\n      post {\n        id\n        title\n        content\n        tags\n        remoteObject\n        language\n        parentId\n        type {\n          id\n          name\n        }\n        createdAt\n        updatedAt\n      }\n    }\n  }\n}": types.RemoveRemoteObjectDocument,
    "mutation updateBlogPost($id: ID!, $input: BlogPostInput!) {\n  blogMutations {\n    updateBlogPost(id: $id, input: $input) {\n      message\n      post {\n        id\n        title\n        content\n        tags\n        remoteObject\n        language\n        parentId\n        type {\n          id\n          name\n        }\n        createdAt\n        updatedAt\n      }\n    }\n  }\n}": types.UpdateBlogPostDocument,
    "mutation getPresignedDownloadUrl($input: BucketKeyInput!) {\n  filestoreMutations {\n    getPresignedDownloadUrl(input: $input) {\n      message\n      url\n    }\n  }\n}": types.GetPresignedDownloadUrlDocument,
    "mutation Login($input: LoginInput!) {\n  gaiaMutations {\n    login(input: $input) {\n      token\n    }\n  }\n}": types.LoginDocument,
    "mutation logout {\n  gaiaMutations {\n    logout {\n      message\n    }\n  }\n}": types.LogoutDocument,
    "query me {\n  gaiaQueries {\n    me {\n      id\n      username\n      personId\n      status\n      createdAt\n      updatedAt\n    }\n  }\n}": types.MeDocument,
    "query myRoles {\n  gaiaQueries {\n    myRoles\n  }\n}": types.MyRolesDocument,
    "query propertySet($ownerKey: String!, $name: String!) {\n  gaiaQueries {\n    propertySet(ownerKey: $ownerKey, name: $name)\n  }\n}": types.PropertySetDocument,
    "mutation createGalleryItem($input: GalleryItemInput!) {\n  galleryMutations {\n    create(input: $input) {\n      message\n      item {\n        id\n        title\n        description\n        content\n        imagePath\n        remoteObject\n        createdAt\n        updatedAt\n      }\n    }\n  }\n}": types.CreateGalleryItemDocument,
    "query listGalleryItems {\n  galleryQueries {\n    list {\n      id\n      title\n      description\n      content\n      imagePath\n      remoteObject\n      createdAt\n      updatedAt\n    }\n  }\n}": types.ListGalleryItemsDocument,
    "query listGalleryItemsByRemoteObjects($ids: [String!]!) {\n  galleryQueries {\n    listByRemoteObjects(ids: $ids) {\n      id\n      title\n      imagePath\n    }\n  }\n}": types.ListGalleryItemsByRemoteObjectsDocument,
    "query locateGalleryItem($id: ID!) {\n  galleryQueries {\n    locate(id: $id) {\n      id\n      title\n      description\n      content\n      imagePath\n      remoteObject\n      createdAt\n      updatedAt\n    }\n  }\n}": types.LocateGalleryItemDocument,
    "query hadesTexts($pagination: PaginationInput) {\n  hadesQueries {\n    texts(pagination: $pagination) {\n      items {\n        id\n        title\n        language\n        level\n      }\n      pageInfo {\n        page\n        size\n        totalPages\n        totalCount\n        hasNextPage\n        hasPreviousPage\n      }\n    }\n  }\n}": types.HadesTextsDocument,
    "query locateReaderTexts($ids: [ID!]!) {\n  hadesQueries {\n    locateReaderTexts(ids: $ids) {\n      id\n      title\n      language\n      level\n      status\n    }\n  }\n}": types.LocateReaderTextsDocument,
    "query hubRegistry {\n  gaiaQueries {\n    hubRegistry {\n      mode\n      apps {\n        key\n        name\n        dir\n        devPort\n        prodPort\n        url\n        description\n        enabled\n        self\n      }\n    }\n  }\n}": types.HubRegistryDocument,
    "mutation saveRegistry($input: HubRegistryInput!) {\n  gaiaMutations {\n    saveRegistry(input: $input) {\n      message\n      registry {\n        mode\n        apps {\n          key\n          name\n          dir\n          devPort\n          prodPort\n          url\n          description\n          enabled\n          self\n        }\n      }\n    }\n  }\n}": types.SaveRegistryDocument,
    "query listAnswersByRemoteObject($remoteObject: String!, $pagination: PaginationInput) {\n  questionQueries {\n    listAnswersByRemoteObject(remoteObject: $remoteObject, pagination: $pagination) {\n      items {\n        id\n        questionId\n        myAnswer\n        correct\n        correctAnswer\n        createdAt\n      }\n      pageInfo {\n        page\n        size\n        totalPages\n        totalCount\n        hasNextPage\n        hasPreviousPage\n      }\n    }\n  }\n}": types.ListAnswersByRemoteObjectDocument,
    "query listQuestions($remoteObject: String, $pagination: PaginationInput) {\n  questionQueries {\n    listQuestions(remoteObject: $remoteObject, pagination: $pagination) {\n      items {\n        id\n        type\n        stem\n        answer\n        explanation\n        options\n        remoteObject\n        createdAt\n      }\n      pageInfo {\n        page\n        size\n        totalPages\n        totalCount\n        hasNextPage\n        hasPreviousPage\n      }\n    }\n  }\n}": types.ListQuestionsDocument,
    "mutation submitAnswer($questionId: ID!, $input: AnswerInput!) {\n  questionMutations {\n    submitAnswer(questionId: $questionId, input: $input) {\n      message\n      answer {\n        id\n        questionId\n        myAnswer\n        correct\n        correctAnswer\n        createdAt\n      }\n    }\n  }\n}": types.SubmitAnswerDocument,
    "query listSongs {\n  stemPlayerQueries {\n    list {\n      id\n      name\n    }\n  }\n}": types.ListSongsDocument,
    "query locateSong($id: ID!) {\n  stemPlayerQueries {\n    locate(id: $id) {\n      name\n      path\n      stems {\n        path\n        name\n      }\n    }\n  }\n}": types.LocateSongDocument,
    "query wikipediaPage($title: String!) {\n  wikiQueries {\n    wikipediaPage(title: $title)\n  }\n}": types.WikipediaPageDocument,
    "query wikipediaRelatedTopics($title: String!) {\n  wikiQueries {\n    wikipediaRelatedTopics(title: $title) {\n      title\n      pageUrl\n      extract\n    }\n  }\n}": types.WikipediaRelatedTopicsDocument,
    "query wikipediaSearch($query: String!) {\n  wikiQueries {\n    wikipediaSearch(query: $query) {\n      title\n      extract\n      pageUrl\n      thumbnailUrl\n    }\n  }\n}": types.WikipediaSearchDocument,
    "query wikipediaSummary($title: String!) {\n  wikiQueries {\n    wikipediaSummary(title: $title) {\n      title\n      extract\n      pageUrl\n      thumbnailUrl\n    }\n  }\n}": types.WikipediaSummaryDocument,
    "query wiktionaryEntry($word: String!) {\n  wikiQueries {\n    wiktionaryEntry(word: $word) {\n      word\n      definitions\n      sourceUrl\n    }\n  }\n}": types.WiktionaryEntryDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation addRemoteObject($postId: ID!, $target: String!) {\n  blogMutations {\n    addRemoteObject(postId: $postId, target: $target) {\n      message\n      post {\n        id\n        title\n        content\n        tags\n        remoteObject\n        language\n        parentId\n        type {\n          id\n          name\n        }\n        createdAt\n        updatedAt\n      }\n    }\n  }\n}"): (typeof documents)["mutation addRemoteObject($postId: ID!, $target: String!) {\n  blogMutations {\n    addRemoteObject(postId: $postId, target: $target) {\n      message\n      post {\n        id\n        title\n        content\n        tags\n        remoteObject\n        language\n        parentId\n        type {\n          id\n          name\n        }\n        createdAt\n        updatedAt\n      }\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query blogDetail($id: ID!) {\n  blogQueries {\n    blogDetail(id: $id) {\n      post {\n        id\n        title\n        content\n        tags\n        remoteObject\n        language\n        parentId\n        parent {\n          id\n          title\n          parent {\n            id\n            title\n          }\n        }\n        type {\n          id\n          name\n        }\n        attachedTexts {\n          id\n          title\n          language\n          level\n          status\n        }\n        createdAt\n        updatedAt\n      }\n      propertySet {\n        entryName\n        values\n        schema {\n          id\n          name\n          ownerKey\n          properties\n        }\n      }\n      linkedPosts {\n        id\n        title\n        type {\n          id\n          name\n        }\n      }\n    }\n  }\n}"): (typeof documents)["query blogDetail($id: ID!) {\n  blogQueries {\n    blogDetail(id: $id) {\n      post {\n        id\n        title\n        content\n        tags\n        remoteObject\n        language\n        parentId\n        parent {\n          id\n          title\n          parent {\n            id\n            title\n          }\n        }\n        type {\n          id\n          name\n        }\n        attachedTexts {\n          id\n          title\n          language\n          level\n          status\n        }\n        createdAt\n        updatedAt\n      }\n      propertySet {\n        entryName\n        values\n        schema {\n          id\n          name\n          ownerKey\n          properties\n        }\n      }\n      linkedPosts {\n        id\n        title\n        type {\n          id\n          name\n        }\n      }\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query blogPostTypes {\n  blogQueries {\n    blogPostTypes {\n      id\n      name\n      description\n    }\n  }\n}"): (typeof documents)["query blogPostTypes {\n  blogQueries {\n    blogPostTypes {\n      id\n      name\n      description\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query children($parentId: ID!, $pagination: PaginationInput) {\n  blogQueries {\n    children(parentId: $parentId, pagination: $pagination) {\n      items {\n        id\n        title\n        content\n        tags\n        remoteObject\n        language\n        parentId\n        type {\n          id\n          name\n        }\n        createdAt\n        updatedAt\n      }\n      pageInfo {\n        page\n        size\n        totalPages\n        totalCount\n        hasNextPage\n        hasPreviousPage\n      }\n    }\n  }\n}"): (typeof documents)["query children($parentId: ID!, $pagination: PaginationInput) {\n  blogQueries {\n    children(parentId: $parentId, pagination: $pagination) {\n      items {\n        id\n        title\n        content\n        tags\n        remoteObject\n        language\n        parentId\n        type {\n          id\n          name\n        }\n        createdAt\n        updatedAt\n      }\n      pageInfo {\n        page\n        size\n        totalPages\n        totalCount\n        hasNextPage\n        hasPreviousPage\n      }\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation createBlogPost($title: String!, $input: BlogPostInput!) {\n  blogMutations {\n    createBlogPost(title: $title, input: $input) {\n      message\n      post {\n        id\n      }\n    }\n  }\n}"): (typeof documents)["mutation createBlogPost($title: String!, $input: BlogPostInput!) {\n  blogMutations {\n    createBlogPost(title: $title, input: $input) {\n      message\n      post {\n        id\n      }\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation deleteBlogPost($id: ID!) {\n  blogMutations {\n    deleteBlogPost(id: $id) {\n      message\n      id\n    }\n  }\n}"): (typeof documents)["mutation deleteBlogPost($id: ID!) {\n  blogMutations {\n    deleteBlogPost(id: $id) {\n      message\n      id\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation ingestBlogFromSource($input: IngestBlogInput!) {\n  blogMutations {\n    ingestBlogFromSource(input: $input) {\n      message\n      post {\n        id\n      }\n    }\n  }\n}"): (typeof documents)["mutation ingestBlogFromSource($input: IngestBlogInput!) {\n  blogMutations {\n    ingestBlogFromSource(input: $input) {\n      message\n      post {\n        id\n      }\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query listBlogPosts($pagination: PaginationInput) {\n  blogQueries {\n    listBlogPosts(pagination: $pagination) {\n      items {\n        id\n        title\n        content\n        tags\n        remoteObject\n        language\n        parentId\n        type {\n          id\n          name\n        }\n        createdAt\n        updatedAt\n      }\n      pageInfo {\n        page\n        size\n        totalPages\n        totalCount\n        hasNextPage\n        hasPreviousPage\n      }\n    }\n  }\n}"): (typeof documents)["query listBlogPosts($pagination: PaginationInput) {\n  blogQueries {\n    listBlogPosts(pagination: $pagination) {\n      items {\n        id\n        title\n        content\n        tags\n        remoteObject\n        language\n        parentId\n        type {\n          id\n          name\n        }\n        createdAt\n        updatedAt\n      }\n      pageInfo {\n        page\n        size\n        totalPages\n        totalCount\n        hasNextPage\n        hasPreviousPage\n      }\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query listBlogPostsByRemoteObjects($ids: [String!]!) {\n  blogQueries {\n    listByRemoteObjects(ids: $ids) {\n      id\n      title\n      type {\n        id\n        name\n      }\n    }\n  }\n}"): (typeof documents)["query listBlogPostsByRemoteObjects($ids: [String!]!) {\n  blogQueries {\n    listByRemoteObjects(ids: $ids) {\n      id\n      title\n      type {\n        id\n        name\n      }\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query locateBlogPost($id: ID!) {\n  blogQueries {\n    locateBlogPost(id: $id) {\n      id\n      title\n      content\n      tags\n      remoteObject\n      language\n      parentId\n      parent {\n        id\n        title\n        parent {\n          id\n          title\n        }\n      }\n      type {\n        id\n        name\n      }\n      attachedTexts {\n        id\n        title\n        language\n        level\n        status\n      }\n      createdAt\n      updatedAt\n    }\n  }\n}"): (typeof documents)["query locateBlogPost($id: ID!) {\n  blogQueries {\n    locateBlogPost(id: $id) {\n      id\n      title\n      content\n      tags\n      remoteObject\n      language\n      parentId\n      parent {\n        id\n        title\n        parent {\n          id\n          title\n        }\n      }\n      type {\n        id\n        name\n      }\n      attachedTexts {\n        id\n        title\n        language\n        level\n        status\n      }\n      createdAt\n      updatedAt\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation removeRemoteObject($postId: ID!, $target: String!) {\n  blogMutations {\n    removeRemoteObject(postId: $postId, target: $target) {\n      message\n      post {\n        id\n        title\n        content\n        tags\n        remoteObject\n        language\n        parentId\n        type {\n          id\n          name\n        }\n        createdAt\n        updatedAt\n      }\n    }\n  }\n}"): (typeof documents)["mutation removeRemoteObject($postId: ID!, $target: String!) {\n  blogMutations {\n    removeRemoteObject(postId: $postId, target: $target) {\n      message\n      post {\n        id\n        title\n        content\n        tags\n        remoteObject\n        language\n        parentId\n        type {\n          id\n          name\n        }\n        createdAt\n        updatedAt\n      }\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation updateBlogPost($id: ID!, $input: BlogPostInput!) {\n  blogMutations {\n    updateBlogPost(id: $id, input: $input) {\n      message\n      post {\n        id\n        title\n        content\n        tags\n        remoteObject\n        language\n        parentId\n        type {\n          id\n          name\n        }\n        createdAt\n        updatedAt\n      }\n    }\n  }\n}"): (typeof documents)["mutation updateBlogPost($id: ID!, $input: BlogPostInput!) {\n  blogMutations {\n    updateBlogPost(id: $id, input: $input) {\n      message\n      post {\n        id\n        title\n        content\n        tags\n        remoteObject\n        language\n        parentId\n        type {\n          id\n          name\n        }\n        createdAt\n        updatedAt\n      }\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation getPresignedDownloadUrl($input: BucketKeyInput!) {\n  filestoreMutations {\n    getPresignedDownloadUrl(input: $input) {\n      message\n      url\n    }\n  }\n}"): (typeof documents)["mutation getPresignedDownloadUrl($input: BucketKeyInput!) {\n  filestoreMutations {\n    getPresignedDownloadUrl(input: $input) {\n      message\n      url\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation Login($input: LoginInput!) {\n  gaiaMutations {\n    login(input: $input) {\n      token\n    }\n  }\n}"): (typeof documents)["mutation Login($input: LoginInput!) {\n  gaiaMutations {\n    login(input: $input) {\n      token\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation logout {\n  gaiaMutations {\n    logout {\n      message\n    }\n  }\n}"): (typeof documents)["mutation logout {\n  gaiaMutations {\n    logout {\n      message\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query me {\n  gaiaQueries {\n    me {\n      id\n      username\n      personId\n      status\n      createdAt\n      updatedAt\n    }\n  }\n}"): (typeof documents)["query me {\n  gaiaQueries {\n    me {\n      id\n      username\n      personId\n      status\n      createdAt\n      updatedAt\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query myRoles {\n  gaiaQueries {\n    myRoles\n  }\n}"): (typeof documents)["query myRoles {\n  gaiaQueries {\n    myRoles\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query propertySet($ownerKey: String!, $name: String!) {\n  gaiaQueries {\n    propertySet(ownerKey: $ownerKey, name: $name)\n  }\n}"): (typeof documents)["query propertySet($ownerKey: String!, $name: String!) {\n  gaiaQueries {\n    propertySet(ownerKey: $ownerKey, name: $name)\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation createGalleryItem($input: GalleryItemInput!) {\n  galleryMutations {\n    create(input: $input) {\n      message\n      item {\n        id\n        title\n        description\n        content\n        imagePath\n        remoteObject\n        createdAt\n        updatedAt\n      }\n    }\n  }\n}"): (typeof documents)["mutation createGalleryItem($input: GalleryItemInput!) {\n  galleryMutations {\n    create(input: $input) {\n      message\n      item {\n        id\n        title\n        description\n        content\n        imagePath\n        remoteObject\n        createdAt\n        updatedAt\n      }\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query listGalleryItems {\n  galleryQueries {\n    list {\n      id\n      title\n      description\n      content\n      imagePath\n      remoteObject\n      createdAt\n      updatedAt\n    }\n  }\n}"): (typeof documents)["query listGalleryItems {\n  galleryQueries {\n    list {\n      id\n      title\n      description\n      content\n      imagePath\n      remoteObject\n      createdAt\n      updatedAt\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query listGalleryItemsByRemoteObjects($ids: [String!]!) {\n  galleryQueries {\n    listByRemoteObjects(ids: $ids) {\n      id\n      title\n      imagePath\n    }\n  }\n}"): (typeof documents)["query listGalleryItemsByRemoteObjects($ids: [String!]!) {\n  galleryQueries {\n    listByRemoteObjects(ids: $ids) {\n      id\n      title\n      imagePath\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query locateGalleryItem($id: ID!) {\n  galleryQueries {\n    locate(id: $id) {\n      id\n      title\n      description\n      content\n      imagePath\n      remoteObject\n      createdAt\n      updatedAt\n    }\n  }\n}"): (typeof documents)["query locateGalleryItem($id: ID!) {\n  galleryQueries {\n    locate(id: $id) {\n      id\n      title\n      description\n      content\n      imagePath\n      remoteObject\n      createdAt\n      updatedAt\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query hadesTexts($pagination: PaginationInput) {\n  hadesQueries {\n    texts(pagination: $pagination) {\n      items {\n        id\n        title\n        language\n        level\n      }\n      pageInfo {\n        page\n        size\n        totalPages\n        totalCount\n        hasNextPage\n        hasPreviousPage\n      }\n    }\n  }\n}"): (typeof documents)["query hadesTexts($pagination: PaginationInput) {\n  hadesQueries {\n    texts(pagination: $pagination) {\n      items {\n        id\n        title\n        language\n        level\n      }\n      pageInfo {\n        page\n        size\n        totalPages\n        totalCount\n        hasNextPage\n        hasPreviousPage\n      }\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query locateReaderTexts($ids: [ID!]!) {\n  hadesQueries {\n    locateReaderTexts(ids: $ids) {\n      id\n      title\n      language\n      level\n      status\n    }\n  }\n}"): (typeof documents)["query locateReaderTexts($ids: [ID!]!) {\n  hadesQueries {\n    locateReaderTexts(ids: $ids) {\n      id\n      title\n      language\n      level\n      status\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query hubRegistry {\n  gaiaQueries {\n    hubRegistry {\n      mode\n      apps {\n        key\n        name\n        dir\n        devPort\n        prodPort\n        url\n        description\n        enabled\n        self\n      }\n    }\n  }\n}"): (typeof documents)["query hubRegistry {\n  gaiaQueries {\n    hubRegistry {\n      mode\n      apps {\n        key\n        name\n        dir\n        devPort\n        prodPort\n        url\n        description\n        enabled\n        self\n      }\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation saveRegistry($input: HubRegistryInput!) {\n  gaiaMutations {\n    saveRegistry(input: $input) {\n      message\n      registry {\n        mode\n        apps {\n          key\n          name\n          dir\n          devPort\n          prodPort\n          url\n          description\n          enabled\n          self\n        }\n      }\n    }\n  }\n}"): (typeof documents)["mutation saveRegistry($input: HubRegistryInput!) {\n  gaiaMutations {\n    saveRegistry(input: $input) {\n      message\n      registry {\n        mode\n        apps {\n          key\n          name\n          dir\n          devPort\n          prodPort\n          url\n          description\n          enabled\n          self\n        }\n      }\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query listAnswersByRemoteObject($remoteObject: String!, $pagination: PaginationInput) {\n  questionQueries {\n    listAnswersByRemoteObject(remoteObject: $remoteObject, pagination: $pagination) {\n      items {\n        id\n        questionId\n        myAnswer\n        correct\n        correctAnswer\n        createdAt\n      }\n      pageInfo {\n        page\n        size\n        totalPages\n        totalCount\n        hasNextPage\n        hasPreviousPage\n      }\n    }\n  }\n}"): (typeof documents)["query listAnswersByRemoteObject($remoteObject: String!, $pagination: PaginationInput) {\n  questionQueries {\n    listAnswersByRemoteObject(remoteObject: $remoteObject, pagination: $pagination) {\n      items {\n        id\n        questionId\n        myAnswer\n        correct\n        correctAnswer\n        createdAt\n      }\n      pageInfo {\n        page\n        size\n        totalPages\n        totalCount\n        hasNextPage\n        hasPreviousPage\n      }\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query listQuestions($remoteObject: String, $pagination: PaginationInput) {\n  questionQueries {\n    listQuestions(remoteObject: $remoteObject, pagination: $pagination) {\n      items {\n        id\n        type\n        stem\n        answer\n        explanation\n        options\n        remoteObject\n        createdAt\n      }\n      pageInfo {\n        page\n        size\n        totalPages\n        totalCount\n        hasNextPage\n        hasPreviousPage\n      }\n    }\n  }\n}"): (typeof documents)["query listQuestions($remoteObject: String, $pagination: PaginationInput) {\n  questionQueries {\n    listQuestions(remoteObject: $remoteObject, pagination: $pagination) {\n      items {\n        id\n        type\n        stem\n        answer\n        explanation\n        options\n        remoteObject\n        createdAt\n      }\n      pageInfo {\n        page\n        size\n        totalPages\n        totalCount\n        hasNextPage\n        hasPreviousPage\n      }\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation submitAnswer($questionId: ID!, $input: AnswerInput!) {\n  questionMutations {\n    submitAnswer(questionId: $questionId, input: $input) {\n      message\n      answer {\n        id\n        questionId\n        myAnswer\n        correct\n        correctAnswer\n        createdAt\n      }\n    }\n  }\n}"): (typeof documents)["mutation submitAnswer($questionId: ID!, $input: AnswerInput!) {\n  questionMutations {\n    submitAnswer(questionId: $questionId, input: $input) {\n      message\n      answer {\n        id\n        questionId\n        myAnswer\n        correct\n        correctAnswer\n        createdAt\n      }\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query listSongs {\n  stemPlayerQueries {\n    list {\n      id\n      name\n    }\n  }\n}"): (typeof documents)["query listSongs {\n  stemPlayerQueries {\n    list {\n      id\n      name\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query locateSong($id: ID!) {\n  stemPlayerQueries {\n    locate(id: $id) {\n      name\n      path\n      stems {\n        path\n        name\n      }\n    }\n  }\n}"): (typeof documents)["query locateSong($id: ID!) {\n  stemPlayerQueries {\n    locate(id: $id) {\n      name\n      path\n      stems {\n        path\n        name\n      }\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query wikipediaPage($title: String!) {\n  wikiQueries {\n    wikipediaPage(title: $title)\n  }\n}"): (typeof documents)["query wikipediaPage($title: String!) {\n  wikiQueries {\n    wikipediaPage(title: $title)\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query wikipediaRelatedTopics($title: String!) {\n  wikiQueries {\n    wikipediaRelatedTopics(title: $title) {\n      title\n      pageUrl\n      extract\n    }\n  }\n}"): (typeof documents)["query wikipediaRelatedTopics($title: String!) {\n  wikiQueries {\n    wikipediaRelatedTopics(title: $title) {\n      title\n      pageUrl\n      extract\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query wikipediaSearch($query: String!) {\n  wikiQueries {\n    wikipediaSearch(query: $query) {\n      title\n      extract\n      pageUrl\n      thumbnailUrl\n    }\n  }\n}"): (typeof documents)["query wikipediaSearch($query: String!) {\n  wikiQueries {\n    wikipediaSearch(query: $query) {\n      title\n      extract\n      pageUrl\n      thumbnailUrl\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query wikipediaSummary($title: String!) {\n  wikiQueries {\n    wikipediaSummary(title: $title) {\n      title\n      extract\n      pageUrl\n      thumbnailUrl\n    }\n  }\n}"): (typeof documents)["query wikipediaSummary($title: String!) {\n  wikiQueries {\n    wikipediaSummary(title: $title) {\n      title\n      extract\n      pageUrl\n      thumbnailUrl\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query wiktionaryEntry($word: String!) {\n  wikiQueries {\n    wiktionaryEntry(word: $word) {\n      word\n      definitions\n      sourceUrl\n    }\n  }\n}"): (typeof documents)["query wiktionaryEntry($word: String!) {\n  wikiQueries {\n    wiktionaryEntry(word: $word) {\n      word\n      definitions\n      sourceUrl\n    }\n  }\n}"];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;