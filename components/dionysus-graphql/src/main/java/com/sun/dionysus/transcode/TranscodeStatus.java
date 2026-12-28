package com.sun.dionysus.transcode;

/**
 * Lifecycle state of a background transcode job.
 */
public enum TranscodeStatus {
  QUEUED,
  RUNNING,
  DONE,
  FAILED
}
