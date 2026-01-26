# 贪吃蛇游戏 API 测试文档

## 环境配置

```bash
# 基础URL
BASE_URL=http://localhost:13091

# 测试用户ID（需要先注册用户）
USER_ID=your_user_id_here

# 获取JWT Token（需要先登录）
TOKEN=your_jwt_token_here
```

## 1. 提交游戏记录

### 请求

```bash
curl -X POST "${BASE_URL}/api/games/snake/records" \
  -H "Content-Type: application/json" \
  -H "X-User-Id: ${USER_ID}" \
  -H "Authorization: Bearer ${TOKEN}" \
  -d '{
    "score": 150,
    "duration": 120000,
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
  }'
```

### 响应示例

```json
{
  "id": "65b1234567890abcdef12345",
  "userId": "user_001",
  "score": 150,
  "duration": 120000,
  "playedAt": "2026-01-26T14:30:00",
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

## 2. 获取用户游戏记录列表

### 请求

```bash
curl -X GET "${BASE_URL}/api/games/snake/records?page=0&size=10" \
  -H "X-User-Id: ${USER_ID}" \
  -H "Authorization: Bearer ${TOKEN}"
```

### 响应示例

```json
{
  "content": [
    {
      "id": "65b1234567890abcdef12345",
      "userId": "user_001",
      "gameType": "SNAKE",
      "score": 150,
      "duration": 120000,
      "playedAt": "2026-01-26T14:30:00",
      "createdAt": "2026-01-26T14:30:00"
    }
  ],
  "pageable": {
    "pageNumber": 0,
    "pageSize": 10
  },
  "totalElements": 42,
  "totalPages": 5
}
```

## 3. 获取游戏详情

### 请求

```bash
curl -X GET "${BASE_URL}/api/games/snake/records/{recordId}/detail" \
  -H "Authorization: Bearer ${TOKEN}"
```

### 响应示例

```json
{
  "id": "65b1234567890abcdef12346",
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

## 4. 获取排行榜

### 请求

```bash
curl -X GET "${BASE_URL}/api/games/snake/leaderboard" \
  -H "Authorization: Bearer ${TOKEN}"
```

### 响应示例

```json
[
  {
    "id": "65b1234567890abcdef12345",
    "userId": "user_001",
    "gameType": "SNAKE",
    "score": 500,
    "duration": 300000,
    "playedAt": "2026-01-26T14:30:00"
  },
  {
    "id": "65b1234567890abcdef12346",
    "userId": "user_002",
    "gameType": "SNAKE",
    "score": 450,
    "duration": 280000,
    "playedAt": "2026-01-26T13:20:00"
  }
]
```

## 5. 获取用户统计信息

### 请求

```bash
curl -X GET "${BASE_URL}/api/games/snake/stats" \
  -H "X-User-Id: ${USER_ID}" \
  -H "Authorization: Bearer ${TOKEN}"
```

### 响应示例

```json
{
  "highScore": 500,
  "totalGames": 42
}
```

## 6. 获取最高连击榜

### 请求

```bash
curl -X GET "${BASE_URL}/api/games/snake/leaderboard/combo" \
  -H "Authorization: Bearer ${TOKEN}"
```

### 响应示例

```json
[
  {
    "id": "65b1234567890abcdef12347",
    "recordId": "65b1234567890abcdef12345",
    "maxCombo": 15,
    "finalLength": 25,
    "difficulty": "HARD"
  }
]
```

## 7. 获取最长蛇长度榜

### 请求

```bash
curl -X GET "${BASE_URL}/api/games/snake/leaderboard/length" \
  -H "Authorization: Bearer ${TOKEN}"
```

### 响应示例

```json
[
  {
    "id": "65b1234567890abcdef12348",
    "recordId": "65b1234567890abcdef12346",
    "finalLength": 53,
    "foodEaten": 50,
    "difficulty": "EASY"
  }
]
```

## 8. 获取难度统计

### 请求

```bash
curl -X GET "${BASE_URL}/api/games/snake/analytics/difficulty" \
  -H "Authorization: Bearer ${TOKEN}"
```

### 响应示例

```json
{
  "EASY": 150,
  "MEDIUM": 320,
  "HARD": 85
}
```

## 9. 获取结束原因统计

### 请求

```bash
curl -X GET "${BASE_URL}/api/games/snake/analytics/end-reason" \
  -H "Authorization: Bearer ${TOKEN}"
```

### 响应示例

```json
{
  "WALL_COLLISION": 280,
  "SELF_COLLISION": 195,
  "MANUAL_QUIT": 80
}
```

## 通用游戏记录 API

### 获取所有游戏记录

```bash
curl -X GET "${BASE_URL}/api/games/records?page=0&size=10" \
  -H "X-User-Id: ${USER_ID}" \
  -H "Authorization: Bearer ${TOKEN}"
```

### 获取指定游戏的排行榜

```bash
curl -X GET "${BASE_URL}/api/games/leaderboard/SNAKE" \
  -H "Authorization: Bearer ${TOKEN}"
```

### 获取最高分

```bash
curl -X GET "${BASE_URL}/api/games/highscore/SNAKE" \
  -H "X-User-Id: ${USER_ID}" \
  -H "Authorization: Bearer ${TOKEN}"
```

### 统计游戏次数

```bash
curl -X GET "${BASE_URL}/api/games/count/SNAKE" \
  -H "X-User-Id: ${USER_ID}" \
  -H "Authorization: Bearer ${TOKEN}"
```

### 获取指定时间范围的记录

```bash
curl -X GET "${BASE_URL}/api/games/records/date-range?startDate=2026-01-01T00:00:00&endDate=2026-01-31T23:59:59" \
  -H "X-User-Id: ${USER_ID}" \
  -H "Authorization: Bearer ${TOKEN}"
```

## PowerShell 测试脚本

### Windows PowerShell

```powershell
# 配置
$BASE_URL = "http://localhost:13091"
$USER_ID = "your_user_id_here"
$TOKEN = "your_jwt_token_here"

# 1. 提交游戏记录
$body = @{
    score = 150
    duration = 120000
    finalLength = 18
    foodEaten = 15
    maxCombo = 5
    difficulty = "MEDIUM"
    gridSize = 20
    finalHeadPosition = @{
        x = 10
        y = 15
    }
    endReason = "WALL_COLLISION"
    totalMoves = 180
} | ConvertTo-Json

$headers = @{
    "Content-Type" = "application/json"
    "X-User-Id" = $USER_ID
    "Authorization" = "Bearer $TOKEN"
}

Invoke-RestMethod -Uri "$BASE_URL/api/games/snake/records" -Method Post -Body $body -Headers $headers

# 2. 获取游戏记录列表
$headers = @{
    "X-User-Id" = $USER_ID
    "Authorization" = "Bearer $TOKEN"
}

Invoke-RestMethod -Uri "$BASE_URL/api/games/snake/records?page=0&size=10" -Method Get -Headers $headers

# 3. 获取排行榜
Invoke-RestMethod -Uri "$BASE_URL/api/games/snake/leaderboard" -Method Get -Headers @{
    "Authorization" = "Bearer $TOKEN"
}

# 4. 获取统计信息
Invoke-RestMethod -Uri "$BASE_URL/api/games/snake/stats" -Method Get -Headers $headers
```

## 测试数据验证

### 检查数据是否保存成功

```bash
# 使用 MongoDB CLI
mongo gamespace

# 查看游戏记录数量
db.game_records.count({ gameType: "SNAKE" })

# 查看详情记录数量
db.snake_details.count()

# 查看最近的记录
db.game_records.find({ gameType: "SNAKE" }).sort({ playedAt: -1 }).limit(5).pretty()

# 查看用户的游戏记录
db.game_records.find({ userId: "user_001" }).sort({ score: -1 }).pretty()

# 验证关联关系
db.game_records.find({ gameType: "SNAKE" }).forEach(function(record) {
    var detail = db.snake_details.findOne({ recordId: record._id.toString() });
    if (!detail) {
        print("Missing detail for record: " + record._id);
    }
});
```

## 常见错误处理

### 400 Bad Request - 验证失败

检查请求参数是否符合验证规则：
- `score` 必须 >= 0
- `duration` 必须 >= 0
- `finalLength` 必须 >= 1
- `difficulty` 必须是 EASY, MEDIUM, HARD 之一
- `endReason` 必须是 WALL_COLLISION, SELF_COLLISION, MANUAL_QUIT 之一

### 404 Not Found - 记录不存在

确认 `recordId` 是否正确，可以先查询游戏记录列表获取有效的 ID。

### 500 Internal Server Error - 服务器错误

检查后端日志，可能的原因：
- MongoDB 连接失败
- 数据库索引未创建
- 缺少必要的依赖

---

**更新时间**: 2026-01-26  
**版本**: v1.0
