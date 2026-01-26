# 🚀 启动服务 - IDE 方式（解决 JDK 问题）

## 问题原因
命令行 Maven 找不到 JDK 17，只有 JRE 8。

## ✅ 解决方案：使用 IntelliJ IDEA

### 1️⃣ 启动 MongoDB
```powershell
docker-compose up -d mongo
```

### 2️⃣ 在 IDE 中启动 games 服务

**重要**：现在只需要启动 **games** 服务，不需要 api-gateway！

#### 步骤：
1. 打开 IntelliJ IDEA
2. 打开项目：`File` → `Open` → 选择 `E:\AI\GamesSpace\apps\backend`
3. 等待 Maven 依赖下载完成
4. 找到文件：`games/src/main/java/com/gamespace/games/GamesApplication.java`
5. 右键点击文件或 `main()` 方法
6. 选择 `Run 'GamesApplication.main()'`

#### 启动成功标志：
```
Tomcat started on port(s): 13092 (http)
Started GamesApplication in X.XXX seconds
Mapped "{[/api/games/snake/records],methods=[POST]}" ...
```

### 3️⃣ 启动前端
```powershell
cd E:\AI\GamesSpace\apps\frontend
pnpm dev
```

前端已配置连接 `http://localhost:13092`（见 `.env.local`）

## 🎮 测试步骤

1. 访问 http://localhost:5173
2. **注册/登录账号**（这个很重要！）
3. 进入贪吃蛇游戏
4. 玩到死亡
5. **F12 开发者工具查看**：
   - Console: `"Game record saved successfully!"`
   - Network: `POST http://localhost:13092/api/games/snake/records` → 201

## 📊 验证数据

```bash
mongo gamespace

# 查看记录
db.game_records.find({ gameType: "SNAKE" }).pretty()
db.snake_details.find().pretty()
```

## ⚠️ 常见问题

### Q: 游戏结束没有 POST 请求？
**检查**：
- 是否已登录？（必须先登录获取 token）
- localStorage 是否有 `gamespace_token`？（F12 → Application → Local Storage）
- Console 是否有错误？

### Q: 401 Unauthorized？
**原因**：没有登录或 token 过期  
**解决**：重新登录

### Q: 404 Not Found？
**检查**：
- games 服务是否在 13092 端口运行？
- 前端 `.env.local` 是否正确配置？

### Q: CORS 错误？
**检查**：games 服务的 application.yml 中是否需要添加 CORS 配置

## 📁 关键文件位置

- **启动类**：`apps/backend/games/src/main/java/com/gamespace/games/GamesApplication.java`
- **配置文件**：`apps/backend/games/src/main/resources/application.yml`
- **前端配置**：`apps/frontend/.env.local`
- **API 代码**：`apps/frontend/src/features/games/snake/api/index.ts`
- **Store**：`apps/frontend/src/features/games/snake/stores/index.ts`

## 🎯 架构说明

```
浏览器 (localhost:5173)
    ↓ 用户登录/注册
    ↓ JWT Token
    ↓
    ↓ 玩游戏 → 死亡
    ↓
    ↓ POST /api/games/snake/records
    ↓ (Authorization: Bearer <token>)
    ↓ (X-User-Id: <从token解析>)
    ↓
games 服务 (localhost:13092)
    ↓ SnakeGameController
    ↓ SnakeGameService
    ↓ GameRecordService
    ↓
MongoDB (localhost:27017)
    ├─ game_records (通用记录)
    └─ snake_details (游戏详情)
```

## ✅ 启动检查清单

环境准备：
- [ ] IntelliJ IDEA 已安装
- [ ] MongoDB 正在运行（docker-compose up -d mongo）
- [ ] 端口 13092 和 5173 未被占用

启动服务：
- [ ] games 服务已在 IDE 中启动
- [ ] 看到 "Started GamesApplication" 日志
- [ ] 看到 Controller 映射日志
- [ ] 前端已启动（pnpm dev）

测试准备：
- [ ] 浏览器打开 F12 开发者工具
- [ ] 已注册/登录账号
- [ ] localStorage 中有 gamespace_token

测试结果：
- [ ] 游戏可以正常运行
- [ ] 游戏死亡有 POST 请求
- [ ] 响应状态 201
- [ ] Console 显示保存成功
- [ ] MongoDB 有新记录

---

**提示**：如果一切正常但还是没有保存数据，可能需要检查：
1. JWT Token 是否包含正确的用户ID
2. 后端日志是否有异常
3. MongoDB 连接是否正常
