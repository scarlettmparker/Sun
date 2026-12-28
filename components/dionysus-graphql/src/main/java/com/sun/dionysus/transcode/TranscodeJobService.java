package com.sun.dionysus.transcode;

import com.sun.dionysus.service.KeyDetailService;
import java.io.IOException;
import java.net.HttpURLConnection;
import java.net.URLConnection;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.time.Duration;
import java.util.Locale;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.Executor;
import java.util.concurrent.atomic.AtomicBoolean;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.HeadObjectRequest;
import software.amazon.awssdk.services.s3.model.NoSuchKeyException;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.S3Exception;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.PutObjectPresignRequest;

/**
 * Queues and tracks background MP4 transcodes for stored MKV and AVI files.
 */
@Service
public class TranscodeJobService {

  private static final Logger logger = LoggerFactory.getLogger(TranscodeJobService.class);
  private static final int ERROR_MESSAGE_LIMIT = 4000;

  private final S3Client s3Client;
  private final S3Presigner s3Presigner;
  private final TranscodeService transcodeService;
  private final TranscodeProperties transcodeProperties;
  private final KeyDetailService keyDetailService;
  private final Executor executor;
  private final ConcurrentMap<JobKey, TranscodeJob> jobs = new ConcurrentHashMap<>();

  /**
   * Creates a transcode job service.
   *
   * @param s3Client the S3 client.
   * @param s3Presigner the internal presigner for uploads.
   * @param transcodeService the ffmpeg transcode service.
   * @param transcodeProperties the transcode settings.
   * @param keyDetailService the key detail metadata service.
   * @param executor the executor running background jobs.
   */
  public TranscodeJobService(
      S3Client s3Client,
      @Qualifier("internalS3Presigner") S3Presigner s3Presigner,
      TranscodeService transcodeService,
      TranscodeProperties transcodeProperties,
      KeyDetailService keyDetailService,
      @Qualifier("transcodeTaskExecutor") Executor executor) {
    this.s3Client = s3Client;
    this.s3Presigner = s3Presigner;
    this.transcodeService = transcodeService;
    this.transcodeProperties = transcodeProperties;
    this.keyDetailService = keyDetailService;
    this.executor = executor;
  }

  /**
   * Starts a transcode unless an MP4 or active job already exists for the key.
   *
   * @param bucket the bucket holding the source.
   * @param key the source key.
   * @return the queued or existing job state.
   */
  public TranscodeJob start(String bucket, String key) {
    if (bucket == null || bucket.isBlank() || key == null || key.isBlank() || key.endsWith("/")) {
      throw new IllegalArgumentException("Invalid bucket or key");
    }
    String lower = key.toLowerCase(Locale.ROOT);
    if (!lower.endsWith(".mkv") && !lower.endsWith(".avi")) {
      throw new IllegalArgumentException("Not a supported format: " + key);
    }
    String mp4Key = toMp4Key(key);
    JobKey jobKey = new JobKey(bucket, key);

    TranscodeJob existing = jobs.get(jobKey);
    if (existing != null && isActive(existing.status())) {
      return existing;
    }
    if (objectExists(bucket, mp4Key)) {
      keyDetailService.createOrUpdateDetail(bucket, mp4Key, mp4Key, contentTypeFor(mp4Key));
      TranscodeJob done = new TranscodeJob(bucket, key, mp4Key, TranscodeStatus.DONE, 1.0, null);
      jobs.put(jobKey, done);
      return done;
    }

    AtomicBoolean created = new AtomicBoolean(false);
    TranscodeJob job = jobs.compute(jobKey, (ignored, current) -> {
      if (current != null && isActive(current.status())) {
        return current;
      }
      created.set(true);
      return new TranscodeJob(bucket, key, mp4Key, TranscodeStatus.QUEUED, 0.0, null);
    });
    if (created.get()) {
      executor.execute(() -> run(jobKey));
    }
    return job;
  }

  /**
   * Looks up the latest job state for a key.
   *
   * @param bucket the bucket holding the source.
   * @param key the source key.
   * @return the job state, or empty when no job has run in this process.
   */
  public Optional<TranscodeJob> find(String bucket, String key) {
    if (bucket == null || key == null) {
      return Optional.empty();
    }
    return Optional.ofNullable(jobs.get(new JobKey(bucket, key)));
  }

  /**
   * Runs one queued transcode, updating its state as it progresses.
   *
   * @param jobKey the key identifying the job.
   */
  private void run(JobKey jobKey) {
    TranscodeJob queued = jobs.get(jobKey);
    if (queued == null) {
      return;
    }
    update(jobKey, TranscodeStatus.RUNNING, 0.0, null);

    Path input = null;
    Path output = null;
    try {
      input = transcodeService.createWorkFile("transcode-in-", ".mkv");
      try (var in = s3Client.getObject(
          GetObjectRequest.builder().bucket(queued.bucket()).key(queued.key()).build())) {
        Files.copy(in, input, StandardCopyOption.REPLACE_EXISTING);
      }
      TranscodeResult result = transcodeService.transcode(input, progress ->
          update(jobKey, TranscodeStatus.RUNNING, progress, null));
      output = result.output();
      uploadViaPresign(queued.bucket(), queued.mp4Key(), output);
      keyDetailService.createOrUpdateDetail(
          queued.bucket(), queued.mp4Key(), queued.mp4Key(), contentTypeFor(queued.mp4Key()));
      if (!transcodeProperties.isKeepOriginal()) {
        s3Client.deleteObject(DeleteObjectRequest.builder()
            .bucket(queued.bucket()).key(queued.key()).build());
        keyDetailService.archiveDetail(queued.bucket(), queued.key());
      }
      update(jobKey, TranscodeStatus.DONE, 1.0, null);
      logger.info(
          "Transcoded {} to {} using {}", queued.key(), queued.mp4Key(), result.encoder());
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
      update(jobKey, TranscodeStatus.FAILED, currentProgress(jobKey), "Transcode interrupted");
      logger.warn("Transcode interrupted for {} in bucket {}", queued.key(), queued.bucket());
    } catch (Exception e) {
      logger.error("Failed to transcode {} in bucket {}", queued.key(), queued.bucket(), e);
      update(jobKey, TranscodeStatus.FAILED, currentProgress(jobKey), errorMessage(e));
    } finally {
      deleteQuietly(input);
      deleteQuietly(output);
    }
  }

  /**
   * Updates the stored state for a job.
   *
   * @param jobKey the key identifying the job.
   * @param status the new status.
   * @param progress the new progress between zero and one.
   * @param error the failure message, or null.
   */
  private void update(JobKey jobKey, TranscodeStatus status, double progress, String error) {
    jobs.computeIfPresent(jobKey, (ignored, current) -> new TranscodeJob(
        current.bucket(), current.key(), current.mp4Key(), status, progress, error));
  }

  /**
   * Reads the last progress recorded for a job.
   *
   * @param jobKey the key identifying the job.
   * @return the recorded progress, or zero when the job is missing.
   */
  private double currentProgress(JobKey jobKey) {
    TranscodeJob current = jobs.get(jobKey);
    return current == null ? 0.0 : current.progress();
  }

  /**
   * Reports whether a job status means the job is still in progress.
   *
   * @param status the job status.
   * @return true for queued and running jobs.
   */
  private boolean isActive(TranscodeStatus status) {
    return status == TranscodeStatus.QUEUED || status == TranscodeStatus.RUNNING;
  }

  /**
   * Reports whether an object exists by sending a HEAD request.
   *
   * @param bucket the bucket holding the object.
   * @param key the object key.
   * @return true when the object exists.
   */
  private boolean objectExists(String bucket, String key) {
    try {
      s3Client.headObject(HeadObjectRequest.builder().bucket(bucket).key(key).build());
      return true;
    } catch (NoSuchKeyException e) {
      return false;
    } catch (S3Exception e) {
      if (e.statusCode() == 404) {
        return false;
      }
      logger.warn("Could not check presence of {}/{}", bucket, key, e);
      return false;
    }
  }

  /**
   * Guesses the MIME type for a key path.
   *
   * @param key the key path.
   * @return the guessed MIME type.
   */
  private String contentTypeFor(String key) {
    String guess = URLConnection.guessContentTypeFromName(key);
    return guess == null ? "application/octet-stream" : guess;
  }

  /**
   * Maps a source video key to its MP4 output key.
   *
   * @param key the source key.
   * @return the source key with its extension replaced by .mp4.
   */
  static String toMp4Key(String key) {
    int dot = key.lastIndexOf('.');
    int slash = key.lastIndexOf('/');
    if (dot > slash) {
      return key.substring(0, dot) + ".mp4";
    }
    return key + ".mp4";
  }

  /**
   * Uploads a local file to S3 via a presigned PUT URL.
   *
   * @param bucket the target bucket.
   * @param key the target key.
   * @param file the local file.
   * @throws IOException when the upload fails.
   */
  void uploadViaPresign(String bucket, String key, Path file) throws IOException {
    var presignReq = PutObjectPresignRequest.builder()
        .putObjectRequest(PutObjectRequest.builder()
            .bucket(bucket).key(key).contentType("video/mp4").build())
        .signatureDuration(Duration.ofHours(1))
        .build();
    var url = s3Presigner.presignPutObject(presignReq).url();
    var conn = (HttpURLConnection) url.openConnection();
    conn.setDoOutput(true);
    conn.setRequestMethod("PUT");
    conn.setRequestProperty("Content-Type", "video/mp4");
    conn.setRequestProperty("x-amz-content-sha256", "UNSIGNED-PAYLOAD");
    conn.setConnectTimeout(30000);
    conn.setReadTimeout(600000);
    conn.setFixedLengthStreamingMode(Files.size(file));
    try (var out = conn.getOutputStream(); var in = Files.newInputStream(file)) {
      in.transferTo(out);
    }
    int status = conn.getResponseCode();
    if (status < 200 || status > 299) {
      try (var err = conn.getErrorStream()) {
        String body = err == null ? "" : new String(err.readAllBytes());
        throw new IOException("Upload failed (" + status + "): " + body);
      }
    }
  }

  /**
   * Builds a short failure message from an exception.
   *
   * @param error the failure.
   * @return the failure message.
   */
  private String errorMessage(Exception error) {
    String message = error.getMessage();
    String value = message == null || message.isBlank()
        ? error.getClass().getSimpleName()
        : message;
    return value.length() <= ERROR_MESSAGE_LIMIT
        ? value
        : value.substring(0, ERROR_MESSAGE_LIMIT);
  }

  /**
   * Deletes a temporary file without failing the caller.
   *
   * @param path the file to delete, or null.
   */
  private void deleteQuietly(Path path) {
    if (path == null) {
      return;
    }
    try {
      Files.deleteIfExists(path);
    } catch (IOException e) {
      logger.warn("Could not delete temporary transcode file {}", path, e);
    }
  }

  /**
   * Identifies a transcode job by bucket and source key.
   *
   * @param bucket the bucket holding the source.
   * @param key the source key.
   */
  private record JobKey(String bucket, String key) {
  }
}
