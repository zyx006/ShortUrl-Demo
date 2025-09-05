package cn.czyx007.controller;

import cn.dev33.satoken.annotation.SaIgnore;
import cn.czyx007.service.ShortUrlService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Controller
@RequiredArgsConstructor
public class RedirectController {

    private final ShortUrlService shortUrlService;

    /**
     * 短链接重定向
     */
    @SaIgnore
    @GetMapping("/s/{shortCode}")
    public String redirect(@PathVariable String shortCode) {
        try {
            String originalUrl = shortUrlService.redirect(shortCode);
            return "redirect:" + originalUrl;
        } catch (Exception e) {
            // 重定向到错误页面或返回错误信息，使用URL编码处理中文字符
            String encodedMessage = URLEncoder.encode(e.getMessage(), StandardCharsets.UTF_8);
            return "redirect:/errors?message=" + encodedMessage;
        }
    }

    /**
     * 错误页面
     */
    @SaIgnore
    @GetMapping("/errors")
    @ResponseBody
    public ResponseEntity<String> error(@RequestParam(required = false) String message) {
    String html = """
        <!DOCTYPE html>
        <html lang="zh-CN">
        <head>
            <meta charset="UTF-8">
            <title>错误提示</title>
            <style>
                body {
                    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
                    background-color: #f5f6fa;
                    margin: 0;
                    padding: 0;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    height: 100vh;
                }
                .card {
                    background: #fff;
                    padding: 2.5rem 3rem;
                    border-radius: 12px;
                    box-shadow: 0 4px 20px rgba(0,0,0,0.1);
                    text-align: center;
                    max-width: 420px;
                }
                .icon {
                    width: 70px;
                    height: 70px;
                    margin-bottom: 1rem;
                    display: block;
                    margin-left: auto;
                    margin-right: auto;
                }
                h1 {
                    color: #e74c3c;
                    font-size: 1.8rem;
                    margin: 0.5rem 0 1rem;
                }
                p {
                    color: #555;
                    font-size: 1.1rem;
                    margin: 0;
                }
            </style>
        </head>
        <body>
            <div class="card">
                <!-- 红色错误图标 -->
                <svg class="icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="12" cy="12" r="10" fill="#e74c3c"/>
                    <line x1="8" y1="8" x2="16" y2="16" stroke="white" stroke-width="2" stroke-linecap="round"/>
                    <line x1="16" y1="8" x2="8" y2="16" stroke="white" stroke-width="2" stroke-linecap="round"/>
                </svg>
                <h1>出错啦！</h1>
                <p>%s</p>
            </div>
        </body>
        </html>
        """.formatted(message != null ? message : "发生错误");
        return ResponseEntity.badRequest().body(html);
    }
}