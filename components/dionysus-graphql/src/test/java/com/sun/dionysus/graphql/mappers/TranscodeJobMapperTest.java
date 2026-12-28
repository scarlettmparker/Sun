package com.sun.dionysus.graphql.mappers;

import static org.assertj.core.api.Assertions.assertThat;

import com.sun.dionysus.codegen.types.TranscodeStatus;
import org.junit.jupiter.api.Test;

/**
 * Unit tests for TranscodeJobMapper.
 */
class TranscodeJobMapperTest {

  private final TranscodeJobMapper mapper = new TranscodeJobMapper();

  @Test
  void map_shouldMapFields() {
    com.sun.dionysus.transcode.TranscodeJob job = new com.sun.dionysus.transcode.TranscodeJob(
        "bucket",
        "tv/movie.mkv",
        "tv/movie.mp4",
        com.sun.dionysus.transcode.TranscodeStatus.RUNNING,
        0.4,
        null);

    com.sun.dionysus.codegen.types.TranscodeJob result = mapper.map(job);

    assertThat(result.getBucket()).isEqualTo("bucket");
    assertThat(result.getKey()).isEqualTo("tv/movie.mkv");
    assertThat(result.getMp4Key()).isEqualTo("tv/movie.mp4");
    assertThat(result.getStatus()).isEqualTo(TranscodeStatus.RUNNING);
    assertThat(result.getProgress()).isEqualTo(0.4);
    assertThat(result.getError()).isNull();
  }

  @Test
  void map_shouldIncludeErrorMessage() {
    com.sun.dionysus.transcode.TranscodeJob job = new com.sun.dionysus.transcode.TranscodeJob(
        "bucket",
        "movie.mkv",
        "movie.mp4",
        com.sun.dionysus.transcode.TranscodeStatus.FAILED,
        0.25,
        "boom");

    com.sun.dionysus.codegen.types.TranscodeJob result = mapper.map(job);

    assertThat(result.getStatus()).isEqualTo(TranscodeStatus.FAILED);
    assertThat(result.getProgress()).isEqualTo(0.25);
    assertThat(result.getError()).isEqualTo("boom");
  }
}
