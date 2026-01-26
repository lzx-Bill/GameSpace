# 贪吃蛇游戏数据保存 - 快速测试指南

## 🔧 后端配置修改

### 1. 模块依赖配置
- ✅ api-gateway 添加了 games 模块依赖
- ✅ ApiGatewayApplication 添加了组件扫描 `com.gamespace.games`
- ✅ games 模块添加了 validation 依赖

### 2. 组件扫描
```java
@ComponentScan(basePackages = {
    "com.gamespace.apigateway",
    "com.gamespace.games"
})
```
这样 games 模块的 Controller 和 Service 都会被 Spring 扫描到。

## 🎮 前端修改

### 1. API 请求头增强
在 [api.ts](e:\AI\GamesSpace\apps\frontend\src\lib\api.ts) 中添加了：
- 自动从 JWT 解析 userId
- 自动添加 `X-User-Id` 请求头

### 2. 游戏结束自动保存
在 [stores/index.ts](e:\AI\GamesSpace\apps\frontend\src\features\games\snake\stores\index.ts) 中：
- `setGameOver()` 方法会自动调用 `saveGameRecord()`
- 保存失败会在控制台打印错误

## 🚀 启动测试

### 1. 清理并重新编译后端
```powershell
# 在 PowerShell 终端执行
cd E:\AI\GamesSpace\apps\backend

# 清理并重新编译
mvn clean install -DskipTests

# 启动 api-gateway
cd api-gateway
mvn spring-boot:run
```

### 2. 启动前端
```powershell
# 在另一个终端
cd E:\AI\GamesSpace\apps\frontend
pnpm dev
```

### 3. 启动 MongoDB
确保 MongoDB 正在运行：
```powershell
# 如果使用 Docker
docker-compose up -d mongo

# 或者启动本地 MongoDB
mongod
```

## 🧪 测试步骤

### 1. 登录系统
1. 访问 http://localhost:5173
2. 登录或注册账号
3. 登录成功后会获得 JWT Token

### 2. 玩贪吃蛇游戏
1. 进入贪吃蛇游戏页面
2. 选择难度（EASY, MEDIUM, HARD）
3. 开始游戏
4. 玩到死亡（撞墙或咬到自己）

### 3. 验证数据保存

#### 方式1：查看浏览器控制台
打开浏览器开发者工具（F12），查看 Console：
- 成功：看到 "Game record saved successfully!"
- 失败：看到错误信息

#### 方式2：查看网络请求
在开发者工具的 Network 标签中：
1. 游戏结束时应该看到一个 `POST /api/games/snake/records` 请求
2. 检查请求头是否包含：
   - `Authorization: Bearer <token>`
   - `X-User-Id: <userId>`
3. 检查响应状态码：
   - `201`: 成功创建
   - `400`: 请求参数错误
   - `401`: 未授权
   - `500`: 服务器错误

#### 方式3：查询 MongoDB
```bash
# 连接 MongoDB
mongo gamespace

# 查看游戏记录数量
db.game_records.count({ gameType: "SNAKE" })

# 查看最新的记录
db.game_records.find({ gameType: "SNAKE" }).sort({ playedAt: -1 }).limit(1).pretty()

# 查看游戏详情
db.snake_details.find().sort({ _id: -1 }).limit(1).pretty()

# 验证关联关系
var record = db.game_records.findOne({ gameType: "SNAKE" });
db.snake_details.findOne({ recordId: record._id.toString() })
```

#### 方式4：使用 API 接口
```bash
# 获取用户的游戏记录列表
curl -X GET "http://localhost:13091/api/games/snake/records?page=0&size=10" \
  -H "Authorization: Bearer <your_token>" \
  -H "X-User-Id: <your_userId>"

# 获取排行榜
curl -X GET "http://localhost:13091/api/games/snake/leaderboard" \
  -H "Authorization: Bearer <your_token>"
```

## 🐛 常见问题排查

### 问题1：游戏结束但没有保存数据

**检查项**：
1. 浏览器控制台是否有错误？
2. Network 标签是否有 POST 请求？
3. 用户是否已登录（有 token）？

**解决方案**：
```typescript
// 在浏览器控制台手动测试
const state = useSnakeGameStore.getState();
await state.saveGameRecord();
```

### 问题2：401 Unauthorized

**原因**：用户未登录或 token 过期

**解决方案**：
1. 重新登录获取新 token
2. 检查 localStorage 中是否有 `gamespace_token`

### 问题3：400 Bad Request

**原因**：请求参数验证失败

**检查项**：
- score >= 0
- duration >= 0
- finalLength >= 1
- difficulty 是否为 EASY/MEDIUM/HARD/EXPERT
- endReason 是否为 WALL_COLLISION/SELF_COLLISION/MANUAL_QUIT

### 问题4：500 Internal Server Error

**检查项**：
1. 后端日志中的错误信息
2. MongoDB 是否正常运行
3. games 模块是否被正确扫描

**查看后端日志**：
```bash
# 在 api-gateway 运行的终端查看日志
# 应该能看到类似的日志：
# "Saved game record for user xxx: recordId=..., score=..."
```

## 📊 数据验证示例

成功保存后，MongoDB 中应该有：

### game_records 集合
```json
{
  "_id": ObjectId("65b1234567890abcdef12345"),
  "userId": "user123",
  "gameType": "SNAKE",
  "score": 150,
  "duration": 120000,
  "playedAt": ISODate("2026-01-26T14:30:00Z"),
  "createdAt": ISODate("2026-01-26T14:30:00Z"),
  "updatedAt": ISODate("2026-01-26T14:30:00Z")
}
```

### snake_details 集合
```json
{
  "_id": ObjectId("65b1234567890abcdef12346"),
  "recordId": "65b1234567890abcdef12345",
  "finalLength": 18,
  "foodEaten": 15,
  "maxCombo": 5,
  "difficulty": "MEDIUM",
  "gridSize": 20,
  "finalHeadPosition": {
    "x": 10,
    "y": 15
  },
  "endReason": "WALL_COLLISION",
  "totalMoves": 180
}
```

## 🎯 测试检查清单

- [ ] 后端编译成功无错误
- [ ] api-gateway 启动成功
- [ ] MongoDB 运行正常
- [ ] 前端启动成功
- [ ] 用户可以登录
- [ ] 游戏可以正常运行
- [ ] 游戏结束时有 POST 请求
- [ ] 控制台显示保存成功
- [ ] MongoDB 中有新记录
- [ ] game_records 和 snake_details 正确关联

## 📝 调试技巧

### 1. 启用详细日志
在 [application.yml](e:\AI\GamesSpace\apps\backend\api-gateway\src\main\resources\application.yml) 添加：
```yaml
logging:
  level:
    com.gamespace: DEBUG
```

### 2. 查看请求数据
在 `SnakeGameController.submitGameRecord()` 方法开头添加：
```java
log.debug("Received game record: {}", request);
```

### 3. 验证组件扫描
在应用启动日志中搜索：
```
Mapped "{[/api/games/snake/records],methods=[POST]}"
```
如果看到这个说明 Controller 被成功加载。

---

**创建时间**: 2026-01-26  
**版本**: v1.0
