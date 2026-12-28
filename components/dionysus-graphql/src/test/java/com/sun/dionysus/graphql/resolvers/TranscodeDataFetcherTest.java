package com.sun.dionysus.graphql.resolvers;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.sun.dionysus.codegen.types.BucketKeyInput;
import com.sun.dionysus.codegen.types.TranscodeJob;
import com.sun.dionysus.codegen.types.TranscodeStatus;
import com.sun.dionysus.graphql.mappers.TranscodeJobMapper;
import com.sun.dionysus.transcode.TranscodeJobService;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

/**
 * Unit tests for TranscodeDataFetcher.
 */
@ExtendWith(MockitoExtension.class)
class TranscodeDataFetcherTest {

  @Mock private TranscodeJobService transcodeJobService;
  @Mock private TranscodeJobMapper transcodeJobMapper;
  @InjectMocks private TranscodeDataFetcher fetcher;

  @Test
  void transcodeStatus_returnsMappedJob() {
    com.sun.dionysus.transcode.TranscodeJob snapshot =
        new com.sun.dionysus.transcode.TranscodeJob(
            "bucket",
            "movie.mkv",
            "movie.mp4",
            com.sun.dionysus.transcode.TranscodeStatus.RUNNING,
            0.5,
            null);
    TranscodeJob mapped = TranscodeJob.newBuilder()
        .bucket("bucket")
        .key("movie.mkv")
        .mp4Key("movie.mp4")
        .status(TranscodeStatus.RUNNING)
        .progress(0.5)
        .build();
    when(transcodeJobService.find("bucket", "movie.mkv")).thenReturn(Optional.of(snapshot));
    when(transcodeJobMapper.map(snapshot)).thenReturn(mapped);

    TranscodeJob result = fetcher.transcodeStatus("bucket", "movie.mkv");

    assertThat(result).isEqualTo(mapped);
  }

  @Test
  void transcodeStatus_returnsNullWhenMissing() {
    when(transcodeJobService.find("bucket", "movie.mkv")).thenReturn(Optional.empty());

    TranscodeJob result = fetcher.transcodeStatus("bucket", "movie.mkv");

    assertThat(result).isNull();
    verifyNoInteractions(transcodeJobMapper);
  }

  @Test
  void transcodeVideo_queuesAndReturnsMappedJob() {
    com.sun.dionysus.transcode.TranscodeJob snapshot =
        new com.sun.dionysus.transcode.TranscodeJob(
            "bucket",
            "movie.mkv",
            "movie.mp4",
            com.sun.dionysus.transcode.TranscodeStatus.QUEUED,
            0.0,
            null);
    TranscodeJob mapped = TranscodeJob.newBuilder()
        .bucket("bucket")
        .key("movie.mkv")
        .mp4Key("movie.mp4")
        .status(TranscodeStatus.QUEUED)
        .progress(0.0)
        .build();
    BucketKeyInput input =
        BucketKeyInput.newBuilder().bucket("bucket").key("movie.mkv").build();
    when(transcodeJobService.start("bucket", "movie.mkv")).thenReturn(snapshot);
    when(transcodeJobMapper.map(snapshot)).thenReturn(mapped);

    TranscodeJob result = fetcher.transcodeVideo(input);

    assertThat(result).isEqualTo(mapped);
    verify(transcodeJobService).start("bucket", "movie.mkv");
  }
}
