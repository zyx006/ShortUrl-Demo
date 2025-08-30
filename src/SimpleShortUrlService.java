import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpServer;

import java.io.*;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.atomic.AtomicLong;

public class SimpleShortUrlService {

    //内存数据库，临时存储短码到长网址的映射（相当于DNS内存缓存）
    private final Map<String, String> urlMap = new HashMap<>();
    //自增ID生成器
    private final AtomicLong idCounter = new AtomicLong(10000);
    //定义62进制的字符集(Base62),0-9/a-z/A-Z
    private static final String BASE62 = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
    //数据存储文件（相当于hosts文件）
    private static final String CSV_FILE = "data/url_mappings.csv";
    //服务端口
    private static final int PORT = 8080;
    //日期时间格式化器
    private static final DateTimeFormatter DT_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    public static void main(String[] args) throws IOException {
        SimpleShortUrlService service = new SimpleShortUrlService();

        log("服务启动中...");
        log("端口号: " + PORT);
        log("数据文件: " + CSV_FILE);

        // 1. 启动时从CSV文件加载已有的映射数据
        service.loadFromCsv();

        // 2. 启动一个简单的HTTP服务器
        HttpServer server = HttpServer.create(new InetSocketAddress(PORT), 0);
        server.createContext("/", service.new RedirectHandler());
        server.createContext("/create", service.new CreateHandler());
        server.setExecutor(null);
        server.start();

        log("短链接服务已启动!");
        log("创建短链: curl http://localhost:" + PORT + "/create?url=您的长网址");
        log("访问短链: http://localhost:" + PORT + "/短码");
        log("服务已就绪，等待请求...");
    }

    /**
     * 日志记录方法
     */
    private static void log(String message) {
        String timestamp = LocalDateTime.now().format(DT_FORMATTER);
        System.out.println("[" + timestamp + "] " + message);
    }

    /**
     * 核心方法：将自增ID转换为62进制的短码
     */
    private String encodeToBase62(long id) {
        StringBuilder shortCode = new StringBuilder();
        long originalId = id;
        while (id > 0) {
            int remainder = (int) (id % 62);
            shortCode.insert(0, BASE62.charAt(remainder));
            id = id / 62;
        }
        log("ID转换: " + originalId + " -> " + shortCode);
        return shortCode.toString();
    }

    /**
     * 创建短链接
     */
    public String createShortUrl(String longUrl) {
        log("开始创建短链接，长网址: " + longUrl);
        // 检查是否已经存在
        for (Map.Entry<String, String> entry : urlMap.entrySet()) {
            if (entry.getValue().equals(longUrl)) {
                String existingShortUrl = "http://localhost:" + PORT + "/" + entry.getKey();
                log("长网址已存在，返回现有短链接: " + existingShortUrl);
                return existingShortUrl;
            }
        }

        // 生成新的短码
        long newId = idCounter.getAndIncrement();
        log("分配新ID: " + newId);
        String shortCode = encodeToBase62(newId);

        // 存储到内存
        urlMap.put(shortCode, longUrl);
        log("存储到内存映射: " + shortCode + " -> " + longUrl);

        // 持久化到CSV文件
        saveToCsv(shortCode, longUrl);

        String shortUrl = "http://localhost:" + PORT + "/" + shortCode;
        log("短链接创建完成: " + shortUrl);
        log("当前内存中映射数量: " + urlMap.size());

        return shortUrl;
    }

    /**
     * 根据短码获取长网址
     */
    public String getLongUrl(String shortCode) {
        String longUrl = urlMap.get(shortCode);
        if (longUrl != null) {
            log("短码解析成功: " + shortCode + " -> " + longUrl);
        } else {
            log("短码未找到: " + shortCode);
        }
        return longUrl;
    }

    /**
     * 保存映射关系到CSV文件
     */
    private void saveToCsv(String shortCode, String longUrl) {
        try (FileWriter writer = new FileWriter(CSV_FILE, true)) {
            writer.append(shortCode).append(',').append(longUrl).append('\n');
            log("持久化到CSV: " + shortCode + " -> " + longUrl);
        } catch (IOException e) {
            log("保存到CSV文件失败: " + e.getMessage());
        }
    }

    /**
     * 从CSV文件加载映射关系
     */
    private void loadFromCsv() {
        File file = new File(CSV_FILE);
        if (!file.exists()) {
            // 确保目录存在
            new File("data").mkdirs();
            log("CSV文件不存在，创建数据目录");
            log("初始ID计数器: " + idCounter.get());
            return;
        }

        try (BufferedReader reader = new BufferedReader(new FileReader(file))) {
            String line;
            while ((line = reader.readLine()) != null) {
                String[] parts = line.split(",", 2);
                if (parts.length == 2) {
                    urlMap.put(parts[0], parts[1]);
                    // 更新ID计数器，避免重复
                    idCounter.set(Math.max(idCounter.get(), decodeFromBase62(parts[0]) + 1));
                }
            }

            log("从CSV文件加载了 " + urlMap.size() + " 条映射记录");
            log("设置ID计数器为: " + idCounter.get());
        } catch (IOException e) {
            log("从CSV文件加载失败: " + e.getMessage());
        }
    }

    /**
     * 将62进制短码解码回数字ID（用于加载时更新计数器）
     */
    private long decodeFromBase62(String shortCode) {
        long id = 0;
        for (int i = 0; i < shortCode.length(); i++) {
            char c = shortCode.charAt(i);
            int digit = BASE62.indexOf(c);
            id = id * 62 + digit;
        }
        log("短码解码: " + shortCode + " -> " + id);
        return id;
    }

    /**
     * 处理短链接重定向
     */
    class RedirectHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            String clientIP = exchange.getRemoteAddress().getAddress().getHostAddress();
            String path = exchange.getRequestURI().getPath().substring(1); // 去掉前面的"/"
            log("收到重定向请求 - 客户端IP: " + clientIP + ", 路径: " + path);

            if (path.isEmpty()) {
                log("访问根路径，返回使用说明");
                String response = "欢迎使用短链接服务！\n创建短链: /create?url=长网址\n访问短链: /短码";
                byte[] responseBytes = response.getBytes(StandardCharsets.UTF_8);
                exchange.getResponseHeaders().set("Content-Type", "text/html;charset=utf-8");
                exchange.sendResponseHeaders(200, responseBytes.length);
                exchange.getResponseBody().write(responseBytes);
            } else {
                // 查找短码对应的长网址
                String longUrl = getLongUrl(path);

                if (longUrl != null) {
                    // 找到映射，返回302重定向
                    exchange.getResponseHeaders().set("Location", longUrl);
                    exchange.sendResponseHeaders(302, -1); // 302 Found
                    log("302重定向: " + path + " -> " + longUrl + " [客户端: " + clientIP + "]");
                } else {
                    // 未找到，返回404
                    String response = "短链接未找到: " + path;
                    byte[] responseBytes = response.getBytes(StandardCharsets.UTF_8);
                    exchange.getResponseHeaders().set("Content-Type", "text/html;charset=utf-8");
                    exchange.sendResponseHeaders(404, responseBytes.length);
                    exchange.getResponseBody().write(responseBytes);
                    log("404未找到: " + path + " [客户端: " + clientIP + "]");
                }
            }
            exchange.close();
        }
    }

    /**
     * 处理创建短链接的请求
     */
    class CreateHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            String clientIP = exchange.getRemoteAddress().getAddress().getHostAddress();
            URI requestUri = exchange.getRequestURI();
            String query = requestUri.getQuery();
            String longUrl = null;

            log("收到创建请求 - 客户端IP: " + clientIP + ", 查询参数: " + query);

            // 解析查询参数（需要URL解码）
            if (query != null && query.startsWith("url=")) {
                // 对URL参数进行解码，处理中文和特殊字符
                longUrl = java.net.URLDecoder.decode(query.substring(4), StandardCharsets.UTF_8);
                log("解码后URL: " + longUrl);
            }

            String response;
            int statusCode;

            if (longUrl != null && !longUrl.isEmpty()) {
                // 验证URL格式（简单验证）
                if (!longUrl.startsWith("http://") && !longUrl.startsWith("https://")) {
                    response = "错误：URL必须以 http:// 或 https:// 开头\n接收到: " + longUrl;
                    statusCode = 400;
                    log("URL格式验证失败: " + longUrl);
                } else {
                    String shortUrl = createShortUrl(longUrl);
                    response = "短链接创建成功:\n长网址: " + longUrl + "\n短链接: " + shortUrl;
                    statusCode = 200;
                    log("创建成功，返回短链接: " + shortUrl);
                }
            } else {
                response = "请提供url参数，例如: /create?url=https://example.com/中文路径";
                statusCode = 400;
                log("缺少URL参数");
            }

            // 设置UTF-8编码头并发送响应
            byte[] responseBytes = response.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().set("Content-Type", "text/plain; charset=UTF-8");
            exchange.sendResponseHeaders(statusCode, responseBytes.length);
            exchange.getResponseBody().write(responseBytes);
            log("请求处理完成，状态码: " + statusCode + " [客户端: " + clientIP + "]");
            exchange.close();
        }
    }

    /**
     * 辅助方法：对URL进行编码（用于创建正确的测试URL）
     */
    private String encodeUrl(String url) {
        return URLEncoder.encode(url, StandardCharsets.UTF_8);
    }
}
