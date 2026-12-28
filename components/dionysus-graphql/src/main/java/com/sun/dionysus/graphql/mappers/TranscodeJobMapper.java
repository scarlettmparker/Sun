package com.sun.dionysus.graphql.mappers;

import com.sun.dionysus.codegen.types.TranscodeJob;
import com.sun.dionysus.codegen.types.TranscodeStatus;
import org.springframework.stereotype.Component;

/**
 * Maps transcode job snapshots to the GraphQL TranscodeJob type.
 */
@Component
public class TranscodeJobMapper {

  /**
   * Maps a transcode job snapshot.
   *
   * @param job the transcode job snapshot.
   * @return the GraphQL transcode job.
   */
  public TranscodeJob map(com.sun.dionysus.transcode.TranscodeJob job) {
    TranscodeJob result = TranscodeJob.newBuilder()
        .bucket(job.bucket())
        .key(job.key())
        .mp4Key(job.mp4Key())
        .status(TranscodeStatus.valueOf(job.status().name()))
        .progress(job.progress())
        .build();
    if (job.error() != null) {
      result.setError(job.error());
    }
    return result;
  }
}
