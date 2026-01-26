# 🚀 数据保存功能测试指南

## ✅ 已完成的修改

### 后端修改（3处）
1. **[api-gateway/pom.xml](e:\AI\GamesSpace\apps\backend\api-gateway\pom.xml)**
   - ✅ 添加了 games 模块依赖

2. **[ApiGatewayApplication.java](e:\AI\GamesSpace\apps\backend\api-gateway\src\main\java\com\gamespace\apigateway\ApiGatewayApplication.java)**
   - ✅ 添加了 `@ComponentScan` 扫描 games 模块

3. **[games/pom.xml](e:\AI\GamesSpace\apps\backend\games\pom.xml)**
   - ✅ 添加了 validation 依赖

### 前端修改（2处）
1. **[api.ts](e:\AI\GamesSpace\apps\frontend\src\lib\api.ts)**
   - ✅ 添加自动解析 JWT 获取 userId
   - ✅ 自动添加 `X-User-Id` 请求头

2. **[stores/index.ts](e:\AI\GamesSpace\apps\frontend\src\features\games\snake\stores\index.ts)**
   - ✅ 游戏结束时自动调用 `saveGameRecord()`
   - ✅ 添加错误日志输出

## 🔨 使用 IDE 编译（推荐）

### 方法1：IntelliJ IDEA
1. 打开项目：`E:\AI\GamesSpace\apps\backend`
2. 右键点击 `backend` 父项目
3. 选择 `Maven` -> `Reload Project`
4. 等待依赖下载完成
5. 运行 `ApiGatewayApplication.main()`

### 方法2：使用启动脚本
```powershell
# 直接运行启动脚本（如果已配置好 Java 17）
cd E:\AI\GamesSpace
.\start-backend.ps1
```

## 🧪 测试步骤

### 1. 启动服务
```powershell
# 终端1：启动后端
cd E:\AI\GamesSpace\apps\backend\api-gateway
mvn spring-boot:run
# 或者在 IDE 中运行 ApiGatewayApplication

# 终端2：启动前端
cd E:\AI\GamesSpace\apps\frontend
pnpm dev

# 确保 MongoDB 正在运行
docker-compose up -d mongo
```

### 2. 玩游戏测试
1. 访问 http://localhost:5173
2. 登录账号
3. 进入贪吃蛇游戏
4. 玩到游戏结束（死亡）

### 3. 验证保存
打开浏览器开发者工具（F12）：

**Console 标签**：
- ✅ 成功：看到 `"Game record saved successfully!"`
- ❌ 失败：看到 `"Failed to save game record:"`

**Network 标签**：
1. 找到 `POST /api/games/snake/records` 请求
2. 查看请求头：
   ```
   Authorization: Bearer eyJhbGc...
   X-User-Id: user123
   ```
3. 查看请求体：
   ```json
   {
     "score": 150,
     "duration": 120000,
     "finalLength": 18,
     ...
   }
   ```
4. 查看响应状态码：
   - `201`: 成功 ✅
   - `400`: 参数错误
   - `401`: 未登录
   - `500`: 服务器错误

### 4. 查询 MongoDB
```bash
# 连接数据库
mongo gamespace

# 查看记录数
db.game_records.count({ gameType: "SNAKE" })

# 查看最新记录
db.game_records.find({ gameType: "SNAKE" }).sort({ playedAt: -1 }).limit(1).pretty()

# 查看详情
db.snake_details.find().sort({ _id: -1 }).limit(1).pretty()
```

## 🐛 常见问题

### Q1: 编译错误 "No compiler is provided"
**原因**：Maven 使用的是 JRE 而非 JDK，或 Java 版本 < 17

**解决**：
1. 安装 Java 17+
2. 设置 JAVA_HOME：
   ```powershell
   $env:JAVA_HOME = "C:\Program Files\Java\jdk-17"
   ```
3. 或在 IDE 中配置 JDK 17

### Q2: 游戏结束但没有发送请求
**检查**：
1. 浏览器控制台是否有错误？
2. 用户是否已登录？
3. localStorage 中是否有 `gamespace_token`？

**调试**：
```javascript
// 在浏览器控制台执行
localStorage.getItem('gamespace_token')  // 应该有值
```

### Q3: 401 Unauthorized
**原因**：Token 无效或过期

**解决**：重新登录获取新 Token

### Q4: 500 Server Error
**检查后端日志**：
1. 是否有异常堆栈？
2. GameRecordService 是否被正确注入？
3. MongoDB 是否连接成功？

## 📋 检查清单

开发环境：
- [ ] Java 17+ 已安装
- [ ] Maven 已配置 JDK（非 JRE）
- [ ] MongoDB 正在运行
- [ ] 端口 13091（后端）和 5173（前端）未被占用

后端：
- [ ] api-gateway 模块编译成功
- [ ] games 模块编译成功
- [ ] ApiGatewayApplication 启动成功
- [ ] 日志中看到 Controller 映射：`Mapped "{[/api/games/snake/records],methods=[POST]}"`

前端：
- [ ] 前端启动成功
- [ ] 可以正常登录
- [ ] 游戏可以运行
- [ ] F12 开发者工具打开

测试：
- [ ] 游戏可以正常死亡
- [ ] 控制台有日志输出
- [ ] Network 有 POST 请求
- [ ] MongoDB 有新记录

## 📞 如果需要帮助

1. **查看后端启动日志**
   - 搜索 "SnakeGameController" 确认 Controller 加载
   - 搜索 "GameRecordService" 确认 Service 加载

2. **查看前端网络请求**
   - 确认请求 URL 正确
   - 确认请求头完整
   - 确认请求体符合验证规则

3. **查看 MongoDB**
   - 确认连接正常
   - 确认集合已创建
   - 确认索引已建立

---

**创建时间**: 2026-01-26  
**测试状态**: 待验证 ⏳  
**下一步**: 编译并启动服务进行测试
