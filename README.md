短链接网址生成示例

创建短链: http://localhost:8080/create?url={待处理的长网址}

访问短链: http://localhost:8080/{生成的短码}

示例：

先访问http://localhost:8080/create?url=https://www.example.com/very/long/url/path?with=many&parameters=here

会生成对应短码2Bj

此时访问 http://localhost:8080/2Bj 即会被302重定向到 https://www.example.com/very/long/url/path?with=many&parameters=here