package com.sun.dionysus.graphql.resolvers;

import com.sun.base.audit.annotation.Audited;
import com.netflix.graphql.dgs.DgsComponent;
import com.netflix.graphql.dgs.DgsData;
import com.sun.dionysus.codegen.types.BucketKeyInput;
import com.sun.dionysus.codegen.types.TranscodeJob;
import com.sun.dionysus.graphql.mappers.TranscodeJobMapper;
import com.sun.dionysus.transcode.TranscodeJobService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;

/**
 * GraphQL data fetchers for background video transcode jobs.
 */
@DgsComponent
public class TranscodeDataFetcher {

  private final TranscodeJobService transcodeJobService;
  private final TranscodeJobMapper transcodeJobMapper;

  /**
   * Creates a transcode data fetcher.
   *
   * @param transcodeJobService the background transcode job service.
   * @param transcodeJobMapper the job mapper.
   */
  public TranscodeDataFetcher(
      TranscodeJobService transcodeJobService, TranscodeJobMapper transcodeJobMapper) {
    this.transcodeJobService = transcodeJobService;
    this.transcodeJobMapper = transcodeJobMapper;
  }

  /**
   * Returns the latest state of a transcode job for a video key.
   *
   * @param bucket the bucket holding the source.
   * @param key the source key.
   * @return the transcode job state, or null when no job exists.
   */
  @Audited(event = "TRANSCODESTATUS", entity = "TranscodeJob")
  @DgsData(parentType = "FilestoreQueries", field = "transcodeStatus")
  @PreAuthorize("@permissions.has('graphql.dionysus.transcodeStatus')")
  @Transactional(readOnly = true)
  public TranscodeJob transcodeStatus(String bucket, String key) {
    return transcodeJobService.find(bucket, key).map(transcodeJobMapper::map).orElse(null);
  }

  /**
   * Queues an MKV or AVI file for conversion to MP4.
   *
   * @param input the bucket and source key.
   * @return the queued or existing transcode job.
   */
  @Audited(event = "TRANSCODEVIDEO", entity = "TranscodeJob")
  @DgsData(parentType = "FilestoreMutations", field = "transcodeVideo")
  @PreAuthorize("@permissions.has('graphql.dionysus.transcodeVideo')")
  @Transactional
  public TranscodeJob transcodeVideo(BucketKeyInput input) {
    return transcodeJobMapper.map(transcodeJobService.start(input.getBucket(), input.getKey()));
  }
}
