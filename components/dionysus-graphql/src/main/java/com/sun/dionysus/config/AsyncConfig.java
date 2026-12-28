package com.sun.dionysus.config;

import com.sun.dionysus.transcode.TranscodeProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

import java.util.concurrent.Executor;

/**
 * Async and scheduling support for torrent jobs and background transcodes.
 */
@Configuration
@EnableAsync
@EnableScheduling
public class AsyncConfig {

  /**
   * Executor used to run torrent downloads and completion uploads off the request thread.
   */
  @Bean(name = "torrentTaskExecutor")
  public Executor torrentTaskExecutor() {
    ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
    executor.setCorePoolSize(3);
    executor.setMaxPoolSize(4);
    executor.setQueueCapacity(64);
    executor.setThreadNamePrefix("torrent-async-");
    executor.setWaitForTasksToCompleteOnShutdown(true);
    executor.setAwaitTerminationSeconds(30);
    executor.initialize();
    return executor;
  }

  /**
   * Executor used to run queued video transcodes off the request thread.
   *
   * @param transcodeProperties the transcode settings.
   */
  @Bean(name = "transcodeTaskExecutor")
  public Executor transcodeTaskExecutor(TranscodeProperties transcodeProperties) {
    int concurrency = Math.max(1, transcodeProperties.getMaxConcurrent());
    ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
    executor.setCorePoolSize(concurrency);
    executor.setMaxPoolSize(concurrency);
    executor.setQueueCapacity(64);
    executor.setThreadNamePrefix("transcode-async-");
    executor.setWaitForTasksToCompleteOnShutdown(true);
    executor.setAwaitTerminationSeconds(30);
    executor.initialize();
    return executor;
  }
}
