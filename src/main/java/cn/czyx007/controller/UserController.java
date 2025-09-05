package cn.czyx007.controller;

import cn.dev33.satoken.annotation.SaCheckLogin;
import cn.dev33.satoken.annotation.SaIgnore;
import cn.dev33.satoken.stp.SaLoginModel;
import cn.dev33.satoken.stp.StpUtil;
import cn.czyx007.entity.User;
import cn.czyx007.service.UserService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
@Validated
public class UserController {

    private final UserService userService;
    private static final long REMEMBER_ME_TIMEOUT = 60 * 60 * 24 * 7; // 7天
    private static final long SESSION_TIMEOUT = 60 * 60 * 2; // 2小时

    @Data
    public static class RegisterRequest {
        @NotBlank(message = "用户名不能为空")
        @Size(min = 3, max = 20, message = "用户名长度必须在3-20个字符之间")
        private String username;

        @NotBlank(message = "邮箱不能为空")
        @Email(message = "邮箱格式不正确")
        private String email;

        @NotBlank(message = "密码不能为空")
        @Size(min = 6, message = "密码长度至少6位")
        private String password;

        private String displayName;
    }

    @Data
    public static class LoginRequest {
        @NotBlank(message = "用户名或邮箱不能为空")
        private String usernameOrEmail;

        @NotBlank(message = "密码不能为空")
        private String password;

        private Boolean rememberMe;
    }

    @Data
    public static class UpdateInfoRequest {
        private String displayName;
        private String avatarUrl;
    }

    @Data
    public static class ChangePasswordRequest {
        @NotBlank(message = "原密码不能为空")
        private String oldPassword;

        @NotBlank(message = "新密码不能为空")
        @Size(min = 6, message = "新密码长度至少6位")
        private String newPassword;
    }

    @Data
    public static class ResetPasswordRequest {
        @NotBlank(message = "邮箱不能为空")
        @Email(message = "邮箱格式不正确")
        private String email;

        @NotBlank(message = "新密码不能为空")
        @Size(min = 6, message = "新密码长度至少6位")
        private String newPassword;
    }

    @Data
    public static class CheckAvailabilityRequest {
        private String username;
        private String email;
    }

    /**
     * 用户注册
     */
    @SaIgnore
    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        try {
            User user = userService.register(
                request.getUsername(),
                request.getEmail(),
                request.getPassword(),
                request.getDisplayName()
            );
            
            // 自动登录 token7天有效(记住我)
            StpUtil.login(user.getId(), new SaLoginModel().setTimeout(REMEMBER_ME_TIMEOUT).setIsLastingCookie(true));
            
            return ResponseEntity.ok(new UserResponse(user));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    /**
     * 用户登录
     */
    @SaIgnore
    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        try {
            User user = userService.login(request.getUsernameOrEmail(), request.getPassword());
            
            // 使用Sa-Token的记住我功能 7天有效
            if (Boolean.TRUE.equals(request.getRememberMe())) {
                StpUtil.login(user.getId(), new SaLoginModel().setTimeout(REMEMBER_ME_TIMEOUT).setIsLastingCookie(true));
            } else {
                // 临时会话，2小时有效
                StpUtil.login(user.getId(), new SaLoginModel().setTimeout(SESSION_TIMEOUT).setIsLastingCookie(true));
            }
            
            return ResponseEntity.ok(new UserResponse(user));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    /**
     * 用户退出登录
     */
    @SaCheckLogin
    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        try {
            userService.logout();
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    /**
     * 获取当前用户信息
     */
    @SaCheckLogin
    @GetMapping("/info")
    public ResponseEntity<?> getCurrentUser() {
        try {
            User user = userService.getCurrentUser();
            return ResponseEntity.ok(new UserResponse(user));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    /**
     * 更新用户信息
     */
    @SaCheckLogin
    @PutMapping("/info")
    public ResponseEntity<?> updateUserInfo(@Valid @RequestBody UpdateInfoRequest request) {
        try {
            User user = userService.updateUserInfo(request.getDisplayName(), request.getAvatarUrl());
            return ResponseEntity.ok(new UserResponse(user));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    /**
     * 修改密码
     */
    @SaCheckLogin
    @PutMapping("/password")
    public ResponseEntity<?> changePassword(@Valid @RequestBody ChangePasswordRequest request) {
        try {
            userService.changePassword(request.getOldPassword(), request.getNewPassword());
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    /**
     * 重置密码
     */
    @SaIgnore
    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        try {
            userService.resetPassword(request.getEmail(), request.getNewPassword());
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    /**
     * 检查用户名和邮箱是否可用
     */
    @SaIgnore
    @PostMapping("/check-availability")
    public ResponseEntity<?> checkAvailability(@RequestBody CheckAvailabilityRequest request) {
        try {
            AvailabilityResponse response = new AvailabilityResponse();
            
            if (request.getUsername() != null) {
                response.setUsernameAvailable(userService.isUsernameAvailable(request.getUsername()));
            }
            
            if (request.getEmail() != null) {
                response.setEmailAvailable(userService.isEmailAvailable(request.getEmail()));
            }
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    @Data
    public static class UserResponse {
        private final Long id;
        private final String username;
        private final String email;
        private final String displayName;
        private final String avatarUrl;
        private final String token;
        private final LocalDateTime createdAt;

        public UserResponse(User user) {
            this.id = user.getId();
            this.username = user.getUsername();
            this.email = user.getEmail();
            this.displayName = user.getDisplayName();
            this.avatarUrl = user.getAvatarUrl();
            this.token = StpUtil.getTokenValue();
            this.createdAt = user.getCreatedAt();
        }
    }

    @Data
    public static class AvailabilityResponse {
        private Boolean usernameAvailable;
        private Boolean emailAvailable;
    }

    @Data
    public static class ErrorResponse {
        private final String message;

        public ErrorResponse(String message) {
            this.message = message;
        }
    }
}