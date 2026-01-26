# 游戏模块独立运行说明

## 问题原因
系统使用的是 Java 8 JRE，但项目需要 Java 17 JDK。

## 解决方案

### 方案1：使用 IntelliJ IDEA（推荐）

1. 打开 IntelliJ IDEA
2. 打开项目：`E:\AI\GamesSpace\apps\backend`
3. 找到 [GamesApplication.java](e:\AI\GamesSpace\apps\backend\games\src\main\java\com\gamespace\games\GamesApplication.java)
4. 右键点击 `main()` 方法
5. 选择 `Run 'GamesApplication'`
6. 游戏服务将在 **13092** 端口启动

### 方案2：更新前端 API 地址使用 api-gateway

由于编译问题，可以暂时让前端请求发到 api-gateway（13091），然后在 api-gateway 中转发到其他服务。

或者简化方案：**将游戏功能暂时集成到 api-gateway 中**。

## 当前架构

```
前端 (5173) → 后端服务
              ├─ api-gateway (13091) - 用户认证、项目管理
              └─ games (13092) - 游戏记录保存 [需要 JDK 17]
```

## 前端 API 配置

前端调用的地址：`http://localhost:13092/api/games/snake/records`

**注意**：需要确保 MongoDB 正在运行。

## 快速测试（使用 IDE）

1. **启动 MongoDB**
   ```powershell
   docker-compose up -d mongo
   ```

2. **在 IDE 中启动 GamesApplication**
   - 端口：13092
   - 日志中应该看到：`Mapped "{[/api/games/snake/records],methods=[POST]}"`

3. **测试 API**
   ```powershell
   curl http://localhost:13092/api/games/snake/records
   ```

4. **启动前端**
   ```powershell
   cd E:\AI\GamesSpace\apps\frontend
   pnpm dev
   ```

5. **更新前端 API 地址**（临时方案）
   在 `.env` 或 `.env.local` 文件中：
   ```
   VITE_API_BASE_URL=http://localhost:13092
   ```

## 验证步骤

1. 玩贪吃蛇游戏到死亡
2. 浏览器 F12 控制台应该看到：
   - `POST http://localhost:13092/api/games/snake/records`
   - 响应状态：201 Created
3. 检查 MongoDB：
   ```bash
   mongo gamespace
   db.game_records.find({ gameType: "SNAKE" }).pretty()
   ```

---

**重要提示**：
- games 模块已经是独立的 Spring Boot 应用
- 所有游戏相关的代码都在 games 模块中
- 不再依赖 api-gateway 模块
- 可以独立编译和运行
