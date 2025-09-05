package cn.czyx007.service;

import cn.dev33.satoken.stp.StpUtil;
import cn.czyx007.entity.ShortUrl;
import cn.czyx007.entity.User;
import cn.czyx007.repository.ShortUrlRepository;
import cn.czyx007.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Random;

@Service
@RequiredArgsConstructor
public class ShortUrlService {
    
    private final ShortUrlRepository shortUrlRepository;
    private final UserRepository userRepository;
    
    @Value("${shorturl.base-url}")
    private String baseUrl;
    
    @Value("${shorturl.trial-expire-minutes:5}")
    private int trialExpireMinutes;
    
    private static final String CHARACTERS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    private static final int CODE_LENGTH = 6;
    private final Random random = new Random();
    
    /**
     * 生成试用短链接（未登录用户）
     */
    @Transactional
    public ShortUrl createTrialShortUrl(String originalUrl, String description) {
        LocalDateTime expiresAt = LocalDateTime.now().plusMinutes(trialExpireMinutes);
        String shortCode = generateUniqueShortCode();
        
        ShortUrl shortUrl = new ShortUrl();
        shortUrl.setOriginalUrl(originalUrl);
        shortUrl.setShortCode(shortCode);
        shortUrl.setDescription(description);
        shortUrl.setExpiresAt(expiresAt);
        shortUrl.setIsTrial(true);
        
        return shortUrlRepository.save(shortUrl);
    }
    
    /**
     * 生成用户短链接（登录用户）
     */
    @Transactional
    public ShortUrl createUserShortUrl(String originalUrl, String description, LocalDateTime expiresAt) {
        if (!StpUtil.isLogin()) {
            throw new RuntimeException("用户未登录");
        }
        
        Long userId = StpUtil.getLoginIdAsLong();
        Optional<User> userOptional = userRepository.findById(userId);
        if (userOptional.isEmpty()) {
            throw new RuntimeException("用户不存在");
        }
        
        String shortCode = generateUniqueShortCode();
        
        ShortUrl shortUrl = new ShortUrl();
        shortUrl.setOriginalUrl(originalUrl);
        shortUrl.setShortCode(shortCode);
        shortUrl.setDescription(description);
        shortUrl.setExpiresAt(expiresAt);
        shortUrl.setUser(userOptional.get());
        shortUrl.setIsTrial(false);
        
        return shortUrlRepository.save(shortUrl);
    }
    
    /**
     * 获取短链接完整URL
     */
    public String getFullShortUrl(String shortCode) {
        return baseUrl + "s/" + shortCode;
    }
    
    /**
     * 重定向到原始URL
     */
    @Transactional
    public String redirect(String shortCode) {
        Optional<ShortUrl> shortUrlOptional = shortUrlRepository.findByShortCode(shortCode);
        if (shortUrlOptional.isEmpty()) {
            throw new RuntimeException("短链接不存在");
        }
        
        ShortUrl shortUrl = shortUrlOptional.get();
        // 检查过期时间，如果expiresAt不为null且已过期，则抛出异常
        if (shortUrl.getExpiresAt() != null && shortUrl.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("短链接已过期");
        }
        
        // 增加点击次数
        shortUrl.setClickCount(shortUrl.getClickCount() + 1);
        shortUrlRepository.save(shortUrl);
        
        return shortUrl.getOriginalUrl();
    }
    
    /**
     * 获取用户的所有短链接
     */
    public List<ShortUrl> getUserShortUrls() {
        if (!StpUtil.isLogin()) {
            throw new RuntimeException("用户未登录");
        }
        
        Long userId = StpUtil.getLoginIdAsLong();
        Optional<User> userOptional = userRepository.findById(userId);
        if (userOptional.isEmpty()) {
            throw new RuntimeException("用户不存在");
        }
        
        return shortUrlRepository.findByUserOrderByCreatedAtDesc(userOptional.get());
    }
    
    /**
     * 分页获取用户的短链接
     */
    public Page<ShortUrl> getUserShortUrls(int page, int size) {
        if (!StpUtil.isLogin()) {
            throw new RuntimeException("用户未登录");
        }
        
        Long userId = StpUtil.getLoginIdAsLong();
        Optional<User> userOptional = userRepository.findById(userId);
        if (userOptional.isEmpty()) {
            throw new RuntimeException("用户不存在");
        }
        
        Pageable pageable = PageRequest.of(page, size);
        return shortUrlRepository.findByUserOrderByCreatedAtDesc(userOptional.get(), pageable);
    }
    
    /**
     * 更新短链接信息
     */
    @Transactional
    public ShortUrl updateShortUrl(Long id, String description, LocalDateTime expiresAt) {
        if (!StpUtil.isLogin()) {
            throw new RuntimeException("用户未登录");
        }
        
        Optional<ShortUrl> shortUrlOptional = shortUrlRepository.findById(id);
        if (shortUrlOptional.isEmpty()) {
            throw new RuntimeException("短链接不存在");
        }
        
        ShortUrl shortUrl = shortUrlOptional.get();
        
        // 检查权限：只有创建者可以修改
        Long userId = StpUtil.getLoginIdAsLong();
        if (shortUrl.getUser() == null || !shortUrl.getUser().getId().equals(userId)) {
            throw new RuntimeException("无权修改此链接");
        }
        
        shortUrl.setDescription(description);
        // 允许将过期时间设置为null（永不过期）
        shortUrl.setExpiresAt(expiresAt);
        
        return shortUrlRepository.save(shortUrl);
    }
    
    /**
     * 删除短链接
     */
    @Transactional
    public void deleteShortUrl(Long id) {
        if (!StpUtil.isLogin()) {
            throw new RuntimeException("用户未登录");
        }
        
        Optional<ShortUrl> shortUrlOptional = shortUrlRepository.findById(id);
        if (shortUrlOptional.isEmpty()) {
            throw new RuntimeException("短链接不存在");
        }
        
        ShortUrl shortUrl = shortUrlOptional.get();
        
        // 检查权限：只有创建者可以删除
        Long userId = StpUtil.getLoginIdAsLong();
        if (shortUrl.getUser() == null || !shortUrl.getUser().getId().equals(userId)) {
            throw new RuntimeException("无权删除此链接");
        }
        
        shortUrlRepository.delete(shortUrl);
    }
    
    /**
     * 生成唯一的短码
     */
    private String generateUniqueShortCode() {
        String code;
        do {
            code = generateRandomCode();
        } while (shortUrlRepository.findByShortCode(code).isPresent());
        
        return code;
    }
    
    /**
     * 生成随机短码
     */
    private String generateRandomCode() {
        StringBuilder sb = new StringBuilder(CODE_LENGTH);
        for (int i = 0; i < CODE_LENGTH; i++) {
            int index = random.nextInt(CHARACTERS.length());
            sb.append(CHARACTERS.charAt(index));
        }
        return sb.toString();
    }
}