package com.sun.dionysus.transcode;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.spy;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import com.sun.dionysus.service.KeyDetailService;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.concurrent.Executor;
import java.util.function.Consumer;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.api.io.TempDir;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import software.amazon.awssdk.core.ResponseInputStream;
import software.amazon.awssdk.http.AbortableInputStream;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectResponse;
import software.amazon.awssdk.services.s3.model.HeadObjectRequest;
import software.amazon.awssdk.services.s3.model.HeadObjectResponse;
import software.amazon.awssdk.services.s3.model.NoSuchKeyException;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;

/**
 * Unit tests for TranscodeJobService.
 */
@ExtendWith(MockitoExtension.class)
class TranscodeJobServiceTest {

  @TempDir Path tempDir;

  @Mock private S3Client s3Client;
  @Mock private S3Presigner s3Presigner;
  @Mock private TranscodeService transcodeService;
  @Mock private TranscodeProperties transcodeProperties;
  @Mock private KeyDetailService keyDetailService;
  @Mock private Executor executor;

  @Test
  void start_queuesJobAndCompletesSuccessfully() throws Exception {
    Path input = Files.createTempFile(tempDir, "in-", ".mkv");
    Path output = Files.writeString(tempDir.resolve("out.mp4"), "mp4");
    stubMissingMp4();
    when(transcodeService.createWorkFile(anyString(), anyString())).thenReturn(input);
    when(s3Client.getObject(any(GetObjectRequest.class))).thenReturn(stream("video"));
    when(transcodeService.transcode(any(Path.class), any()))
        .thenReturn(new TranscodeResult(output, false, "h264_nvenc"));
    TranscodeJobService service = spy(newService(Runnable::run));
    doNothing().when(service).uploadViaPresign(anyString(), anyString(), any(Path.class));

    TranscodeJob started = service.start("bucket", "movie.mkv");

    assertThat(started.status()).isEqualTo(TranscodeStatus.QUEUED);
    TranscodeJob finished = service.find("bucket", "movie.mkv").orElseThrow();
    assertThat(finished.status()).isEqualTo(TranscodeStatus.DONE);
    assertThat(finished.progress()).isEqualTo(1.0);
    assertThat(finished.mp4Key()).isEqualTo("movie.mp4");
    verify(service).uploadViaPresign(eq("bucket"), eq("movie.mp4"), eq(output));
    verify(keyDetailService).createOrUpdateDetail("bucket", "movie.mp4", "movie.mp4", "video/mp4");
    verify(keyDetailService).archiveDetail("bucket", "movie.mkv");
    verify(s3Client).deleteObject(any(DeleteObjectRequest.class));
    assertThat(input).doesNotExist();
    assertThat(output).doesNotExist();
  }

  @Test
  void start_returnsExistingMp4WithoutQueueing() {
    when(s3Client.headObject(any(HeadObjectRequest.class)))
        .thenReturn(HeadObjectResponse.builder().build());
    TranscodeJobService service = newService(executor);

    TranscodeJob job = service.start("bucket", "folder/movie.mkv");

    assertThat(job.status()).isEqualTo(TranscodeStatus.DONE);
    assertThat(job.progress()).isEqualTo(1.0);
    assertThat(job.mp4Key()).isEqualTo("folder/movie.mp4");
    verify(keyDetailService)
        .createOrUpdateDetail("bucket", "folder/movie.mp4", "folder/movie.mp4", "video/mp4");
    verifyNoInteractions(transcodeService, executor);
  }

  @Test
  void start_deduplicatesActiveJob() {
    stubMissingMp4();
    TranscodeJobService service = newService(executor);

    TranscodeJob first = service.start("bucket", "movie.mkv");
    TranscodeJob second = service.start("bucket", "movie.mkv");

    assertThat(first).isEqualTo(second);
    verify(executor, times(1)).execute(any(Runnable.class));
    verifyNoInteractions(transcodeService);
  }

  @Test
  void start_marksFailedWhenTranscodeThrows() throws Exception {
    Path input = Files.createTempFile(tempDir, "in-", ".mkv");
    stubMissingMp4();
    when(transcodeService.createWorkFile(anyString(), anyString())).thenReturn(input);
    when(s3Client.getObject(any(GetObjectRequest.class))).thenReturn(stream("video"));
    when(transcodeService.transcode(any(Path.class), any())).thenAnswer(invocation -> {
      @SuppressWarnings("unchecked")
      Consumer<Double> listener = invocation.getArgument(1);
      listener.accept(0.4);
      throw new IOException("boom");
    });
    TranscodeJobService service = spy(newService(Runnable::run));

    service.start("bucket", "movie.mkv");

    TranscodeJob failed = service.find("bucket", "movie.mkv").orElseThrow();
    assertThat(failed.status()).isEqualTo(TranscodeStatus.FAILED);
    assertThat(failed.progress()).isEqualTo(0.4);
    assertThat(failed.error()).isEqualTo("boom");
    verify(service, never()).uploadViaPresign(anyString(), anyString(), any(Path.class));
    verifyNoInteractions(keyDetailService);
    assertThat(input).doesNotExist();
  }

  @Test
  void start_rejectsUnsupportedKey() {
    TranscodeJobService service = newService(executor);

    assertThatThrownBy(() -> service.start("bucket", "movie.txt"))
        .isInstanceOf(IllegalArgumentException.class);
    verifyNoInteractions(s3Client, transcodeService, executor);
  }

  @Test
  void find_returnsEmptyWhenNoJobExists() {
    TranscodeJobService service = newService(executor);

    assertThat(service.find("bucket", "movie.mkv")).isEmpty();
  }

  @Test
  void toMp4Key_replacesNestedExtension() {
    assertThat(TranscodeJobService.toMp4Key("tv/movie/movie.mkv")).isEqualTo("tv/movie/movie.mp4");
    assertThat(TranscodeJobService.toMp4Key("tv/movie")).isEqualTo("tv/movie.mp4");
  }

  /**
   * Creates a service using the supplied executor.
   *
   * @param executor the executor running jobs.
   * @return the transcode job service.
   */
  private TranscodeJobService newService(Executor executor) {
    return new TranscodeJobService(
        s3Client, s3Presigner, transcodeService, transcodeProperties, keyDetailService, executor);
  }

  /**
   * Stubs the MP4 existence check to report a missing object.
   */
  private void stubMissingMp4() {
    when(s3Client.headObject(any(HeadObjectRequest.class)))
        .thenThrow(NoSuchKeyException.builder().message("missing").build());
  }

  /**
   * Creates an S3 object stream for a string payload.
   *
   * @param value the payload.
   * @return the object stream.
   */
  private ResponseInputStream<GetObjectResponse> stream(String value) {
    byte[] bytes = value.getBytes(StandardCharsets.UTF_8);
    return new ResponseInputStream<>(
        GetObjectResponse.builder().contentLength((long) bytes.length).build(),
        AbortableInputStream.create(new ByteArrayInputStream(bytes)));
  }
}
