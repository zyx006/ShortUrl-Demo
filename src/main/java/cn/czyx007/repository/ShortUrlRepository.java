package cn.czyx007.repository;

import cn.czyx007.entity.ShortUrl;
import cn.czyx007.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface ShortUrlRepository extends JpaRepository<ShortUrl, Long> {
    
    Optional<ShortUrl> findByShortCode(String shortCode);
    
    List<ShortUrl> findByUserOrderByCreatedAtDesc(User user);
    
    @Query("SELECT s FROM ShortUrl s WHERE s.user = :user ORDER BY s.createdAt DESC")
    Page<ShortUrl> findByUserOrderByCreatedAtDesc(@Param("user") User user, Pageable pageable);
    
    List<ShortUrl> findByUserAndExpiresAtAfterOrderByCreatedAtDesc(User user, LocalDateTime now);
    
    @Query("SELECT s FROM ShortUrl s WHERE s.expiresAt > :now ORDER BY s.createdAt DESC")
    List<ShortUrl> findActiveUrls(@Param("now") LocalDateTime now);
    
    @Query("SELECT s FROM ShortUrl s WHERE s.user = :user AND (s.description LIKE %:keyword% OR s.originalUrl LIKE %:keyword%) ORDER BY s.createdAt DESC")
    List<ShortUrl> findByUserAndKeyword(@Param("user") User user, @Param("keyword") String keyword);
    
    long countByUser(User user);
    
    @Query("SELECT COUNT(s) FROM ShortUrl s WHERE s.user = :user AND s.expiresAt > :now")
    long countActiveByUser(@Param("user") User user, @Param("now") LocalDateTime now);
    
    // 查询已过期的试用链接
    @Query("SELECT s FROM ShortUrl s WHERE s.isTrial = true AND s.expiresAt < :now")
    List<ShortUrl> findExpiredTrialUrls(@Param("now") LocalDateTime now);
    
    // 查询已过期的非试用链接，且过期时间超过指定时长
    @Query("SELECT s FROM ShortUrl s WHERE s.isTrial = false AND s.expiresAt < :expiredBefore")
    List<ShortUrl> findExpiredNonTrialUrls(@Param("expiredBefore") LocalDateTime expiredBefore);
}