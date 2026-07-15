# 贪吃蛇游戏数据保存系统

## 概述

贪吃蛇游戏数据保存系统采用**混合模式**设计，将游戏记录分为两部分：
- **通用游戏记录** (`game_records`): 所有游戏共用的基础数据
- **游戏专属详情** (`snake_details`): 贪吃蛇游戏特有的详细信息

## 数据库结构

### 1. 通用游戏记录集合 (game_records)

**位置**: `api-gateway` 模块

**字段说明**:
```java
{
  _id: String,                  // MongoDB 自动生成的ID
  userId: String,               // 玩家用户ID
  gameType: String,             // 游戏类型 (SNAKE, TETRIS, etc.)
  score: Integer,               // 最终分数
  duration: Long,               // 游戏时长（毫秒）
  playedAt: LocalDateTime,      // 游戏开始时间
  createdAt: LocalDateTime,     // 记录创建时间（自动）
  updatedAt: LocalDateTime      // 记录更新时间（自动）
}
```

**索引**:
- `userId + playedAt` (降序): 查询用户游戏历史
- `gameType + score` (降序): 生成排行榜
- `userId` (单独索引): 快速用户查询
- `playedAt` (单独索引): 时间范围查询

### 2. 贪吃蛇详情集合 (snake_details)

**位置**: `games/snake` 模块

**字段说明**:
```java
{
  _id: String,                         // MongoDB 自动生成的ID
  recordId: String,                    // 关联的游戏记录ID（外键）
  finalLength: Integer,                // 最终蛇的长度
  foodEaten: Integer,                  // 吃掉的食物数量
  maxCombo: Integer,                   // 最高连击数
  difficulty: String,                  // 游戏难度 (EASY, MEDIUM, HARD)
  gridSize: Integer,                   // 地图大小
  finalHeadPosition: {                 // 蛇头最终位置
    x: Integer,
    y: Integer
  },
  endReason: String,                   // 结束原因 (WALL_COLLISION, SELF_COLLISION, MANUAL_QUIT)
  totalMoves: Integer                  // 总移动步数
}
```

**索引**:
- `recordId` (唯一索引): 关联查询，确保一对一关系
- `difficulty`: 按难度统计分析
- `endReason`: 分析玩家死亡原因

## API 接口

### 提交游戏记录

```http
POST /api/games/snake/records
Content-Type: application/json
Authorization: Bearer <token>

{
  "score": 150,
  "duration": 120000,
  "finalLength": 18,
  "foodEaten": 15,
  "maxCombo": 5,
  "difficulty": "MEDIUM",
  "gridSize": 20,
  "finalHeadPosition": { "x": 10, "y": 15 },
  "endReason": "WALL_COLLISION",
  "totalMoves": 180
}
```

**响应**: 完整的游戏记录（通用 + 详情）

### 查询用户游戏记录

```http
GET /api/games/snake/records?page=0&size=10
Authorization: Bearer <token>
```

**响应**: 分页的游戏记录列表

### 获取游戏详情

```http
GET /api/games/snake/records/{recordId}/detail
```

**响应**: 游戏的详细信息

### 获取排行榜

```http
GET /api/games/snake/leaderboard
```

**响应**: 按分数排序的前100名玩家

### 获取用户统计

```http
GET /api/games/snake/stats
Authorization: Bearer <token>
```

**响应**:
```json
{
  "highScore": 250,
  "totalGames": 42
}
```

### 获取最高连击榜

```http
GET /api/games/snake/leaderboard/combo
```

**响应**: 按最高连击数排序的前10名

### 获取最长蛇长度榜

```http
GET /api/games/snake/leaderboard/length
```

**响应**: 按最终蛇长度排序的前10名

### 难度统计

```http
GET /api/games/snake/analytics/difficulty
```

**响应**:
```json
{
  "EASY": 150,
  "MEDIUM": 320,
  "HARD": 85
}
```

### 结束原因统计

```http
GET /api/games/snake/analytics/end-reason
```

**响应**:
```json
{
  "WALL_COLLISION": 280,
  "SELF_COLLISION": 195,
  "MANUAL_QUIT": 80
}
```

## 通用游戏接口（api-gateway）

### 获取所有游戏记录

```http
GET /api/games/records?page=0&size=10
Authorization: Bearer <token>
```

### 获取指定游戏类型的记录

```http
GET /api/games/records/{gameType}?page=0&size=10
Authorization: Bearer <token>
```

### 获取游戏排行榜

```http
GET /api/games/leaderboard/{gameType}
```

### 获取最高分

```http
GET /api/games/highscore/{gameType}
Authorization: Bearer <token>
```

### 统计游戏次数

```http
GET /api/games/count/{gameType}
Authorization: Bearer <token>
```

## 代码结构

### api-gateway 模块

```
api-gateway/
├── model/
│   ├── GameRecord.java          # 通用游戏记录实体
│   └── GameType.java            # 游戏类型枚举
├── repository/
│   └── GameRecordRepository.java # 游戏记录仓库
├── service/
│   └── GameRecordService.java   # 游戏记录服务
├── controller/
│   └── GameRecordController.java # 通用游戏控制器
└── config/
    └── MongoAuditingConfig.java # MongoDB审计配置
```

### games/snake 模块

```
games/snake/
├── model/
│   └── SnakeGameDetail.java     # 贪吃蛇详情实体
├── repository/
│   └── SnakeGameDetailRepository.java # 详情仓库
├── service/
│   └── SnakeGameService.java    # 贪吃蛇服务
├── controller/
│   └── SnakeGameController.java # 贪吃蛇控制器
├── dto/
│   ├── SnakeGameRequest.java    # 请求DTO
│   └── SnakeGameResponse.java   # 响应DTO
└── config/
    └── MongoIndexConfig.java    # 索引配置
```

## 数据流程

1. **游戏结束时**:
   - 前端收集游戏数据（分数、时长、蛇长度等）
   - 调用 `POST /api/games/snake/records` 提交数据
   
2. **后端处理**:
   - `SnakeGameController` 接收请求
   - `SnakeGameService.saveCompleteGameRecord()` 处理
   - 先调用 `GameRecordService.createGameRecord()` 保存通用记录
   - 再调用 `saveGameDetail()` 保存游戏详情
   - 返回完整的游戏响应

3. **查询时**:
   - 通用查询（排行榜、历史记录）使用 `GameRecordRepository`
   - 详情查询使用 `SnakeGameDetailRepository`
   - 通过 `recordId` 关联两个集合

## 索引优化策略

### game_records 集合
- **用户历史查询**: `{userId: 1, playedAt: -1}`
- **排行榜生成**: `{gameType: 1, score: -1}`
- **快速用户查询**: `{userId: 1}`

### snake_details 集合
- **关联查询**: `{recordId: 1}` (unique)
- **难度分析**: `{difficulty: 1}`
- **死亡原因分析**: `{endReason: 1}`

## 统计分析功能

系统提供多维度的数据统计：

1. **用户维度**:
   - 最高分
   - 游戏次数
   - 历史记录

2. **游戏维度**:
   - 全局排行榜
   - 最高连击榜
   - 最长蛇长度榜

3. **分析维度**:
   - 难度分布统计
   - 结束原因分析
   - 时间范围统计

## 性能考虑

1. **索引优化**: 所有常用查询都有对应索引
2. **分页查询**: 避免一次性加载大量数据
3. **批量查询**: 支持批量获取详情，减少数据库请求
4. **关联查询**: 通过 recordId 高效关联两个集合

## 扩展性

添加新游戏时，只需：

1. 创建新的详情模型（如 `TetrisGameDetail`）
2. 创建对应的 Repository 和 Service
3. 在 `GameType` 枚举中添加新类型
4. 复用 `GameRecordService` 处理通用记录

## 注意事项

1. **事务处理**: `saveCompleteGameRecord()` 使用 `@Transactional` 确保数据一致性
2. **唯一约束**: `recordId` 在详情表中必须唯一
3. **时间戳**: `playedAt` 记录游戏开始时间，`createdAt` 自动填充
4. **验证**: 所有请求参数都经过 `@Valid` 验证

---

**创建时间**: 2026-01-26  
**版本**: v1.0
