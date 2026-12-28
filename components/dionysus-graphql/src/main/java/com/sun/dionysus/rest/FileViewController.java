package com.sun.dionysus.rest;
import com.sun.base.audit.annotation.NotAudited;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.StreamingResponseBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.HeadObjectRequest;
import software.amazon.awssdk.services.s3.model.NoSuchKeyException;
import software.amazon.awssdk.services.s3.model.S3Exception;
/**
 * Streams S3 objects inline (for browser viewing / video playback) with
 * full Range header support for seeking.
 */
@RestController
@RequestMapping("/api")
public class FileViewController {

  private static final Logger log = LoggerFactory.getLogger(FileViewController.class);

  @Autowired
  private S3Client s3Client;

  /**
   * Streams the object for inline viewing. Supports HTTP Range for seeking.
   */
  @NotAudited(reason = "read endpoint")
  @GetMapping("/view/{bucket}")
  public ResponseEntity<StreamingResponseBody> viewFile(
      @PathVariable String bucket,
      @RequestParam String key,
      HttpServletRequest request) {

    if (key == null || key.isBlank() || key.endsWith("/")) {
      return ResponseEntity.badRequest().build();
    }

    var head = headObject(bucket, key);
    if (head == null) return ResponseEntity.notFound().build();

    long contentLength = head.contentLength() == null ? -1 : head.contentLength();
    MediaType mediaType = MediaType.APPLICATION_OCTET_STREAM;
    if (head.contentType() != null) {
      try { mediaType = MediaType.parseMediaType(head.contentType()); } catch (Exception ignored) {}
    }

    String rangeHeader = request.getHeader(HttpHeaders.RANGE);
    if (rangeHeader != null && rangeHeader.startsWith("bytes=")) {
      return serveRange(bucket, key, rangeHeader, contentLength, mediaType);
    }

    var getReq = GetObjectRequest.builder().bucket(bucket).key(key).build();
    var objectStream = s3Client.getObject(getReq);

    return ResponseEntity.ok()
        .header(HttpHeaders.CONTENT_DISPOSITION, "inline")
        .contentType(mediaType)
        .contentLength(contentLength)
        .header(HttpHeaders.ACCEPT_RANGES, "bytes")
        .body(os -> { try (var is = objectStream) { is.transferTo(os); } });
  }

  /**
   * Handles a byte-range request (seeking in video).
   */
  private ResponseEntity<StreamingResponseBody> serveRange(
      String bucket, String key, String rangeHeader, long total, MediaType mediaType) {

    try {
      String range = rangeHeader.replace("bytes=", "").split(",")[0].trim();
      long start, end;
      if (range.startsWith("-")) {
        end = total - 1;
        start = total + Long.parseLong(range);
      } else if (range.endsWith("-")) {
        start = Long.parseLong(range.replace("-", ""));
        end = total - 1;
      } else {
        String[] parts = range.split("-");
        start = Long.parseLong(parts[0]);
        end = parts.length > 1 ? Long.parseLong(parts[1]) : total - 1;
      }
      if (start > end || start >= total) {
        return ResponseEntity.status(HttpStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
            .header(HttpHeaders.CONTENT_RANGE, "bytes */" + total)
            .build();
      }
      end = Math.min(end, total - 1);
      long length = end - start + 1;

      var getReq = GetObjectRequest.builder()
          .bucket(bucket).key(key).range("bytes=" + start + "-" + end)
          .build();
      var objectStream = s3Client.getObject(getReq);

      long finalEnd = end;
      return ResponseEntity.status(HttpStatus.PARTIAL_CONTENT)
          .header(HttpHeaders.CONTENT_DISPOSITION, "inline")
          .contentType(mediaType)
          .contentLength(length)
          .header(HttpHeaders.ACCEPT_RANGES, "bytes")
          .header(HttpHeaders.CONTENT_RANGE, "bytes " + start + "-" + finalEnd + "/" + total)
          .body(os -> { try (var is = objectStream) { is.transferTo(os); } });
    } catch (NumberFormatException e) {
      return ResponseEntity.status(HttpStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
          .header(HttpHeaders.CONTENT_RANGE, "bytes */" + total)
          .build();
    }
  }

  /**
   * Fetches object metadata, or null on 404.
   */
  private HeadCache headObject(String bucket, String key) {
    try {
      return new HeadCache(s3Client.headObject(
          HeadObjectRequest.builder().bucket(bucket).key(key).build()));
    } catch (NoSuchKeyException e) {
      return null;
    } catch (S3Exception e) {
      if (e.statusCode() == 404) return null;
      log.error("Error checking key {} in bucket {}", key, bucket, e);
      return null;
    }
  }

  /**
   * Cached fields from a HEAD response.
   */
  private record HeadCache(Long contentLength, String contentType) {
    HeadCache(software.amazon.awssdk.services.s3.model.HeadObjectResponse r) {
      this(r.contentLength(), r.contentType());
    }
  }
}
