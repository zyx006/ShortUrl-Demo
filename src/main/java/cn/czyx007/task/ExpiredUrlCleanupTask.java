package cn.czyx007.task;

import cn.czyx007.repository.ShortUrlRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
@Slf4j
public class ExpiredUrlCleanupTask {

    private final ShortUrlRepository shortUrlRepository;

    @Value("${shorturl.trial-expire-minutes:5}")
    private int trialExpireMinutes;

    /**
     * 定时清理过期链接
     * 每${shorturl.trial-expire-minutes}分钟执行一次
     */
    @Scheduled(fixedRateString = "${shorturl.trial-expire-minutes:5}", timeUnit = java.util.concurrent.TimeUnit.MINUTES)
    @Transactional
    public void cleanupExpiredUrls() {
        LocalDateTime now = LocalDateTime.now();
        
        try {
            // 1. 删除所有已过期的试用链接
            var expiredTrialUrls = shortUrlRepository.findExpiredTrialUrls(now);
            if (!expiredTrialUrls.isEmpty()) {
                shortUrlRepository.deleteAll(expiredTrialUrls);
                log.info("已删除 {} 个过期的试用链接", expiredTrialUrls.size());
            }

            // 2. 删除过期时间超过${shorturl.trial-expire-minutes} * 6的非试用链接
            LocalDateTime expiredBefore = now.minusMinutes(trialExpireMinutes * 6L);
            var expiredNonTrialUrls = shortUrlRepository.findExpiredNonTrialUrls(expiredBefore);
            if (!expiredNonTrialUrls.isEmpty()) {
                shortUrlRepository.deleteAll(expiredNonTrialUrls);
                log.info("已删除 {} 个过期超过 {} 分钟的非试用链接", 
                        expiredNonTrialUrls.size(), trialExpireMinutes * 6);
            }

        } catch (Exception e) {
            log.error("清理过期链接时发生错误", e);
        }
    }
}