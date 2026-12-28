package com.sun.dionysus.transcode;

/**
 * Snapshot of a background transcode job returned by the transcode API.
 *
 * @param bucket bucket holding the source video.
 * @param key key of the source video.
 * @param mp4Key key of the output MP4.
 * @param status current job status.
 * @param progress transcode progress between zero and one.
 * @param error failure message, or null when no failure was recorded.
 */
public record TranscodeJob(
    String bucket,
    String key,
    String mp4Key,
    TranscodeStatus status,
    double progress,
    String error) {
}
