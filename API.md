# 短链接服务API文档

## 基础信息

- **基础URL**: http://localhost:8080
- **认证方式**: Sa-Token Token认证（登录后自动获取）
- **数据格式**: JSON

## 用户认证接口

### 1. 用户注册

- **URL**: POST /api/user/register
- **权限**: 无需认证
- **请求体**:

```
JSON
{
  "username": "string (3-20字符)",
  "email": "string (邮箱格式)",
  "password": "string (至少6位)",
  "displayName": "string (可选)"
}
```

- **响应**: 注册成功自动登录，返回用户信息和token

### 2. 用户登录

- **URL**: POST /api/user/login
- **权限**: 无需认证
- **请求体**:

```
JSON
{
  "usernameOrEmail": "string",
  "password": "string"
}
```

- **响应**: 登录成功返回用户信息和token

### 3. 获取当前用户信息

- **URL**: GET /api/user/info
- **权限**: 需要登录
- **响应**: 返回当前登录用户信息

### 4. 更新用户信息

- **URL**: PUT /api/user/info
- **权限**: 需要登录
- **请求体**:

```
JSON
{
  "displayName": "string",
  "avatarUrl": "string"
}
```

### 5. 修改密码

- **URL**: PUT /api/user/password
- **权限**: 需要登录
- **请求体**:

```
JSON
{
  "oldPassword": "string",
  "newPassword": "string (至少6位)"
}
```

### 6. 重置密码

- **URL**: POST /api/user/reset-password
- **权限**: 无需认证
- **请求体**:

```
JSON
{
  "email": "string (邮箱格式)",
  "newPassword": "string (至少6位)"
}
```

### 7. 检查用户名/邮箱可用性

- **URL**: POST /api/user/check-availability
- **权限**: 无需认证
- **请求体**:

```
JSON
{
  "username": "string",
  "email": "string"
}
```

- **响应**: 返回可用性状态

### 8. 用户退出登录

- **URL**: POST /api/user/logout
- **权限**: 需要登录

## 短链接管理接口

### 1. 创建试用短链接

- **URL**: POST /api/shorturl/trial
- **权限**: 无需认证
- **请求体**:

```
JSON
{
  "originalUrl": "string",
  "description": "string (可选)"
}
```

- **响应**: 返回短链接信息（5分钟后自动过期）

### 2. 创建用户短链接

- **URL**: POST /api/shorturl/create
- **权限**: 需要登录
- **请求体**:

```
JSON
{
  "originalUrl": "string",
  "description": "string (可选)",
  "expiresAt": "string (ISO时间格式)"
}
```

### 3. 获取用户的所有短链接（支持分页）

- **URL**: GET /api/shorturl/my
- **权限**: 需要登录
- **查询参数**:
  - `page` - 页码（从0开始，默认0）
  - `size` - 每页大小（默认10）
- **响应**: 返回分页的短链接列表

**响应示例**:
```json
{
  "content": [
    {
      "id": 1,
      "originalUrl": "https://example.com",
      "shortCode": "abc123",
      "description": "示例链接",
      "expiresAt": "2024-01-01T12:00:00",
      "clickCount": 10,
      "createdAt": "2023-12-01T10:00:00",
      "isTrial": false,
      "user": {
        "id": 1,
        "username": "testuser",
        "email": "test@example.com",
        "displayName": "测试用户",
        "avatarUrl": "https://example.com/avatar.jpg"
      }
    }
  ],
  "page": 0,
  "size": 10,
  "totalElements": 25,
  "totalPages": 3,
  "first": true,
  "last": false
}
```

### 4. 更新短链接信息

- **URL**: PUT /api/shorturl/{id}
- **权限**: 需要登录
- **请求体**:

```
JSON
{
  "description": "string (可选)",
  "expiresAt": "string (ISO时间格式，可选，传null表示永不过期)"
}
```

### 5. 删除短链接

- **URL**: DELETE /api/shorturl/{id}
- **权限**: 需要登录

## 重定向接口

### 1. 短链接重定向

- **URL**: GET /s/{shortCode}
- **权限**: 无需认证
- **功能**: 重定向到原始URL

### 2. API重定向

- **URL**: GET /api/shorturl/redirect/{shortCode}
- **权限**: 无需认证
- **功能**: 返回302重定向响应

## 错误处理

所有接口统一返回格式：

```
JSON
{
  "message": "错误信息"
}
```

## 注意事项

1. 所有需要认证的接口必须在请求头中包含正确的Sa-Token
2. 试用短链接5分钟后自动过期
3. 用户短链接可以自定义过期时间，支持设置为永不过期
4. 密码使用BCrypt加密存储
5. 支持用户名或邮箱登录
6. 短链接列表接口支持分页查询，默认每页10条数据
7. 系统定时清理过期链接：
   - 试用链接：5分钟后自动清理
   - 用户链接：过期30分钟后清理
8. 更新短链接时，expiresAt字段可以设置为null表示永不过期

## 响应示例

### 用户信息响应

```
JSON
{
  "id": 1,
  "username": "testuser",
  "email": "test@example.com",
  "displayName": "测试用户",
  "avatarUrl": "https://example.com/avatar.
  jpg"
}
```

### 短链接创建响应

```
JSON
{
  "id": 1,
  "shortCode": "abc123",
  "shortUrl": "http://localhost:8080/s/abc123",
  "originalUrl": "https://example.com",
  "description": "示例链接",
  "expiresAt": "2024-01-01T12:00:00",
  "clickCount": 0,
  "createdAt": "2023-12-01T10:00:00",
  "isTrial": false,
  "user": {
    "id": 1,
    "username": "testuser",
    "email": "test@example.com",
    "displayName": "测试用户",
    "avatarUrl": "https://example.com/avatar.jpg"
  }
}
```

### 可用性检查响应

```
JSON
{
  "usernameAvailable": true,
  "emailAvailable": false
}
```

### 分页响应格式

所有分页接口统一返回以下格式：

```json
{
  "content": [数组数据],
  "page": 0,
  "size": 10,
  "totalElements": 100,
  "totalPages": 10,
  "first": true,
  "last": false
}
```

- `content`: 当前页的数据列表
- `page`: 当前页码（从0开始）
- `size`: 每页大小
- `totalElements`: 总元素数量
- `totalPages`: 总页数
- `first`: 是否是第一页
- `last`: 是否是最后一页