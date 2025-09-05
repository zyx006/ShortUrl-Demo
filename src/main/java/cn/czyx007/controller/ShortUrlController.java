package cn.czyx007.controller;

import cn.dev33.satoken.annotation.SaCheckLogin;
import cn.dev33.satoken.annotation.SaIgnore;
import cn.czyx007.entity.ShortUrl;
import cn.czyx007.entity.User;
import cn.czyx007.service.ShortUrlService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import org.springframework.data.domain.Page;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/shorturl")
@RequiredArgsConstructor
@Validated
public class ShortUrlController {

    private final ShortUrlService shortUrlService;

    @Data
    public static class CreateTrialRequest {
        @NotBlank(message = "原始URL不能为空")
        private String originalUrl;
        
        private String description;
    }

    @Data
    public static class CreateUserRequest {
        @NotBlank(message = "原始URL不能为空")
        private String originalUrl;
        
        private String description;
        
        private LocalDateTime expiresAt;
    }

    @Data
    public static class UpdateRequest {
        private String description;
        private LocalDateTime expiresAt;
    }

    /**
     * 创建试用短链接（无需登录）
     */
    @SaIgnore
    @PostMapping("/trial")
    public ResponseEntity<?> createTrial(@Valid @RequestBody CreateTrialRequest request) {
        try {
            ShortUrl shortUrl = shortUrlService.createTrialShortUrl(
                request.getOriginalUrl(), 
                request.getDescription()
            );
            
            return ResponseEntity.ok(new ShortUrlResponse(shortUrl));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    /**
     * 创建用户短链接（需要登录）
     */
    @SaCheckLogin
    @PostMapping("/create")
    public ResponseEntity<?> createUserShortUrl(@Valid @RequestBody CreateUserRequest request) {
        try {
            ShortUrl shortUrl = shortUrlService.createUserShortUrl(
                request.getOriginalUrl(),
                request.getDescription(),
                request.getExpiresAt()
            );
            
            return ResponseEntity.ok(new ShortUrlResponse(shortUrl));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    /**
     * 重定向到原始URL
     */
    @SaIgnore
    @GetMapping("/redirect/{shortCode}")
    public ResponseEntity<?> redirect(@PathVariable String shortCode) {
        try {
            String originalUrl = shortUrlService.redirect(shortCode);
            return ResponseEntity.status(302).header("Location", originalUrl).build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    /**
     * 获取用户的所有短链接
     */
    @SaCheckLogin
    @GetMapping("/my")
    public ResponseEntity<?> getMyShortUrls(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        try {
            Page<ShortUrl> shortUrlsPage = shortUrlService.getUserShortUrls(page, size);
            List<ShortUrlResponse> responses = shortUrlsPage.getContent().stream()
                .map(ShortUrlResponse::new)
                .toList();
            
            // 返回分页响应
            PagedResponse<ShortUrlResponse> pagedResponse = new PagedResponse<>(
                responses,
                shortUrlsPage.getNumber(),
                shortUrlsPage.getSize(),
                shortUrlsPage.getTotalElements(),
                shortUrlsPage.getTotalPages(),
                shortUrlsPage.isFirst(),
                shortUrlsPage.isLast()
            );
            
            return ResponseEntity.ok(pagedResponse);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    /**
     * 更新短链接信息
     */
    @SaCheckLogin
    @PutMapping("/{id}")
    public ResponseEntity<?> updateShortUrl(@PathVariable Long id, @Valid @RequestBody UpdateRequest request) {
        try {
            ShortUrl shortUrl = shortUrlService.updateShortUrl(id, request.getDescription(), request.getExpiresAt());
            return ResponseEntity.ok(new ShortUrlResponse(shortUrl));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    /**
     * 删除短链接
     */
    @SaCheckLogin
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteShortUrl(@PathVariable Long id) {
        try {
            shortUrlService.deleteShortUrl(id);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    @Data
    public static class CreateResponse {
        private final String shortCode;
        private final String shortUrl;
        private final LocalDateTime expiresAt;
    }

    @Data
    public static class ShortUrlResponse {
        private final Long id;
        private final String originalUrl;
        private final String shortCode;
        private final String description;
        private final LocalDateTime expiresAt;
        private final Integer clickCount;
        private final LocalDateTime createdAt;
        private final LocalDateTime updatedAt;
        private final Boolean isTrial;
        private final UserInfoResponse user;

        public ShortUrlResponse(ShortUrl shortUrl) {
            this.id = shortUrl.getId();
            this.originalUrl = shortUrl.getOriginalUrl();
            this.shortCode = shortUrl.getShortCode();
            this.description = shortUrl.getDescription();
            this.expiresAt = shortUrl.getExpiresAt();
            this.clickCount = shortUrl.getClickCount();
            this.createdAt = shortUrl.getCreatedAt();
            this.updatedAt = shortUrl.getUpdatedAt();
            this.isTrial = shortUrl.getIsTrial();
            this.user = shortUrl.getUser() != null ? new UserInfoResponse(shortUrl.getUser()) : null;
        }
    }

    @Data
    public static class UserInfoResponse {
        private final Long id;
        private final String username;
        private final String email;
        private final String displayName;
        private final String avatarUrl;

        public UserInfoResponse(User user) {
            this.id = user.getId();
            this.username = user.getUsername();
            this.email = user.getEmail();
            this.displayName = user.getDisplayName();
            this.avatarUrl = user.getAvatarUrl();
        }
    }

    @Data
    public static class ErrorResponse {
        private final String message;
        
        public ErrorResponse(String message) {
            this.message = message;
        }
    }
    
    @Data
    public static class PagedResponse<T> {
        private final List<T> content;
        private final int page;
        private final int size;
        private final long totalElements;
        private final int totalPages;
        private final boolean first;
        private final boolean last;
        
        public PagedResponse(List<T> content, int page, int size, long totalElements, int totalPages, boolean first, boolean last) {
            this.content = content;
            this.page = page;
            this.size = size;
            this.totalElements = totalElements;
            this.totalPages = totalPages;
            this.first = first;
            this.last = last;
        }
    }
}