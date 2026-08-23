# 后端轻量化与模块化重构说明

## 重构目标与演进

为了彻底解决双 Java Spring Boot 带来的高内存占用（~1GB）与冷启动缓慢（15s+）问题，GameSpace 进行了全栈同构轻量化改造，演进为 **TypeScript + Hono + better-sqlite3** 的轻量级模块化单体架构。

## 最终架构结构

```
apps/backend/
├── package.json              # 后端单包管理与脚本
├── tsconfig.json             # TypeScript 配置 (NodeNext)
├── vitest.config.ts          # 极速单元测试配置
└── src/
    ├── config/               # 环境变量与 JWT 密钥解析
    ├── db/                   # SQLite 数据库与 schema.sql 初始化 (WAL 模式)
    ├── middleware/           # JWT 鉴权与全局异常拦截中间件
    ├── modules/              # 业务子域模块
    │   ├── auth/             # 注册、登录、BCrypt 密码哈希
    │   ├── users/            # 个人中心资料查询与更新
    │   ├── projects/         # 看板 Plan CRUD 与标签管理
    │   ├── games/            # 通用战绩上报、分页列表与游玩聚合统计
    │   └── snake/            # 贪吃蛇专属战绩与难度分析
    ├── app.ts                # Hono 路由与中间件挂载
    ├── server.ts             # 服务启动入口 (Port: 13091)
    └── tests/                # 单元测试集
```

## 核心收益

1. **极致轻量**：常驻内存从 ~1GB 直降至 **~26MB**（减少 97% 以上）；
2. **极速冷启动**：从 15s+ 缩短至 **<60ms**；
3. **极简开发流**：无需安装 JDK 17、Maven 或独立数据库进程，Node.js 20+ 一栈到底；
4. **前后端类型打通**：前后端共享 TypeScript DTO 与类型契约；
5. **门禁与自动化**：与 Agent Doctor Harness (`npm run doctor`) 深度集成，全量单元测试耗时仅 ~400ms。
