# 短链接生成器

基于Spring Boot 3、Sa-Token、Lombok等技术栈开发的简易短链接生成器，支持SQLite和PostgreSQL数据库无缝切换。

## 技术栈

### 后端技术栈
- **Spring Boot 3.2.0** - 后端框架
- **Sa-Token 1.37.0** - 认证授权框架（注解方式）
- **Lombok** - 简化代码
- **SQLite** - 默认数据库
- **PostgreSQL** - 可选数据库
- **Spring Data JPA** - 数据持久化
- **Spring Validation** - 参数校验
- **Spring Scheduler** - 定时任务调度

### 前端技术栈
- **React 18.3.1** - 前端框架
- **TypeScript** - 类型安全
- **Vite 6.2.0** - 构建工具
- **Tailwind CSS 3.4.17** - CSS框架
- **React Router 7.3.0** - 路由管理
- **Sonner 2.0.2** - 消息提示
- **Framer Motion 12.9.2** - 动画效果

## 功能特性

### 1. 未登录用户功能
- 创建试用短链接（5分钟后自动过期）
- 支持设置链接描述

### 2. 登录用户功能
- 创建自定义短链接（自由设置过期时间）
- 个人链接管理（查看、编辑、删除）
- 支持链接描述和过期时间设置

### 3. 用户管理功能
- 用户注册
- 用户登录
- 个人信息编辑
- 密码修改
- 密码重置/找回
- 用户退出登录

### 4. 系统管理功能
- 分页查询支持
- 过期链接自动清理
- 实时点击统计

## 数据库配置

### 默认配置（SQLite）
```yaml
spring:
  profiles:
    active: sqlite
```

### PostgreSQL配置
1. 修改 `application.yml`：
```yaml
spring:
  profiles:
    active: postgresql
```

2. 配置数据库连接信息（application-postgresql.yml）

## API接口

### 短链接接口
- `POST /api/shorturl/trial` - 创建试用短链接
- `POST /api/shorturl/create` - 创建用户短链接（需登录）
- `GET /api/shorturl/my?page=0&size=10` - 获取用户短链接列表（支持分页）
- `PUT /api/shorturl/{id}` - 更新短链接信息
- `DELETE /api/shorturl/{id}` - 删除短链接
- `GET /s/{shortCode}` - 重定向到原始URL
- `GET /api/shorturl/redirect/{shortCode}` - API重定向

### 用户接口
- `POST /api/user/register` - 用户注册
- `POST /api/user/login` - 用户登录
- `POST /api/user/logout` - 用户退出
- `GET /api/user/info` - 获取用户信息
- `PUT /api/user/info` - 更新用户信息
- `PUT /api/user/password` - 修改密码
- `POST /api/user/reset-password` - 重置密码
- `POST /api/user/check-availability` - 检查用户名/邮箱可用性

## 快速开始

1. 克隆项目
2. 配置数据库（默认使用SQLite，无需额外配置）
3. 运行应用：
```bash
mvn spring-boot:run
```

4. 访问API：http://localhost:8080

## 项目结构

### 后端结构
```
src/main/java/cn/czyx007/
├── ShortUrlApplication.java      # 应用入口
├── config/
│   ├── CorsConfig.java          # 跨域配置
│   └── SecurityConfig.java       # 安全配置
├── controller/
│   ├── ShortUrlController.java   # 短链接控制器
│   ├── UserController.java       # 用户控制器
│   └── RedirectController.java   # 重定向控制器
├── entity/
│   ├── User.java                 # 用户实体
│   └── ShortUrl.java             # 短链接实体
├── repository/
│   ├── UserRepository.java       # 用户数据访问
│   └── ShortUrlRepository.java   # 短链接数据访问
├── service/
│   ├── UserService.java          # 用户服务
│   └── ShortUrlService.java      # 短链接服务
├── handler/
│   └── GlobalExceptionHandler.java # 全局异常处理
└── task/
    └── ExpiredUrlCleanupTask.java # 过期链接清理任务
```

### 前端结构
```
frontend/src/
├── components/                  # 公共组件
│   ├── Empty.tsx                # 空状态组件
│   ├── ErrorBoundary.tsx        # 错误边界组件
│   └── Layout/
│       └── Navbar.tsx           # 导航栏组件
├── contexts/                    # React Context
│   └── authContext.tsx         # 认证上下文
├── hooks/                       # 自定义Hooks
│   └── useTheme.ts              # 主题Hook
├── lib/                         # 工具库
│   ├── api.ts                   # API接口定义
│   └── utils.ts                 # 工具函数
├── pages/                       # 页面组件
│   ├── Auth/                    # 认证相关页面
│   │   ├── ForgotPassword.tsx   # 忘记密码
│   │   ├── Login.tsx            # 登录页面
│   │   └── Register.tsx        # 注册页面
│   ├── Dashboard.tsx            # 仪表板页面
│   ├── Error.tsx                # 错误页面
│   ├── Expired.tsx              # 过期页面
│   ├── Home.tsx                 # 首页
│   ├── NotFound.tsx             # 404页面
│   ├── Profile.tsx              # 个人资料页面
│   └── ShortUrlRedirect.tsx      # 短链接重定向页面
└── App.tsx                      # 应用根组件
```

## 注意事项

1. 默认使用SQLite数据库，数据文件为 `shorturl.db`
2. 切换数据库时请确保相应的数据库服务已启动
3. 试用链接5分钟后自动过期
4. 所有API均支持RESTful风格
5. 使用Sa-Token注解进行权限控制
6. 支持分页查询，默认每页10条数据
7. 系统定时清理过期链接，试用链接5分钟后清理，用户链接过期30分钟后清理
8. 前端支持响应式设计，适配桌面和移动设备
9. 支持暗色/亮色主题切换

## 新增功能

### 分页功能
- 后端支持Spring Data JPA分页查询
- 前端React组件实现分页控件
- 显示当前页/总页数和当前数量/总数量

### 过期时间管理
- 支持设置永不过期（expiresAt为null）
- 编辑时可清空过期时间
- 定时任务自动清理过期链接

### 用户体验优化
- 实时点击统计显示
- 加载状态提示
- 错误边界处理
- 响应式布局设计

## 许可证

MIT License