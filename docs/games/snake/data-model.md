# 贪吃蛇游戏数据模型

## 数据库设计

采用**混合模式**：通用记录 + 游戏专属详情

### 1. 通用游戏记录（game_records）

存储在 `api-gateway` 模块，所有游戏共用。

```typescript
{
  _id: ObjectId,           // MongoDB 自动生成
  userId: String,          // 用户ID
  gameType: String,        // 游戏类型：SNAKE
  score: Number,           // 最终分数
  duration: Number,        // 游戏时长（毫秒）
  playedAt: Date,          // 游戏时间
  createdAt: Date,         // 创建时间
  updatedAt: Date          // 更新时间
}
```

### 2. 贪吃蛇详情（snake_details）

存储在 `game-snake` 模块，贪吃蛇专属。

```typescript
{
  _id: ObjectId,                    // MongoDB 自动生成
  recordId: String,                 // 关联的游戏记录ID
  finalLength: Number,              // 最终蛇的长度
  foodEaten: Number,                // 吃掉的食物数量
  maxCombo: Number,                 // 最高连击数
  difficulty: String,               // 游戏难度：EASY, MEDIUM, HARD
  gridSize: Number,                 // 地图大小
  finalHeadPosition: {              // 蛇头最终位置
    x: Number,
    y: Number
  },
  endReason: String,                // 结束原因：WALL_COLLISION, SELF_COLLISION, MANUAL_QUIT
  totalMoves: Number                // 总移动步数
}
```

## Java 实体类

### SnakeGameDetail.java

```java
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "snake_details")
public class SnakeGameDetail {
    
    @Id
    private String id;
    
    private String recordId;
    private Integer finalLength;
    private Integer foodEaten;
    private Integer maxCombo;
    private String difficulty;
    private Integer gridSize;
    private Position finalHeadPosition;
    private String endReason;
    private Integer totalMoves;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Position {
        private Integer x;
        private Integer y;
    }
}
```

## TypeScript 类型定义

### types/index.ts

```typescript
export interface Position {
  x: number;
  y: number;
}

export interface SnakeGameState {
  snake: Position[];
  food: Position;
  direction: Direction;
  score: number;
  gameOver: boolean;
  isPaused: boolean;
  gridSize: number;
  speed: number;
  foodEaten: number;
  maxCombo: number;
  currentCombo: number;
  totalMoves: number;
}

export enum Direction {
  UP = "UP",
  DOWN = "DOWN",
  LEFT = "LEFT",
  RIGHT = "RIGHT"
}

export enum Difficulty {
  EASY = "EASY",
  MEDIUM = "MEDIUM",
  HARD = "HARD"
}

export interface SnakeGameRecord {
  id: string;
  userId: string;
  score: number;
  duration: number;
  playedAt: string;
  finalLength: number;
  foodEaten: number;
  maxCombo: number;
  difficulty: string;
  gridSize: number;
  finalHeadPosition: Position;
  endReason: string;
  totalMoves: number;
}
```

## API 接口

### 提交游戏记录

```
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

### 获取游戏详情

```
GET /api/games/snake/records/{recordId}/detail
Authorization: Bearer <token>
```

### 获取用户记录列表

```
GET /api/games/snake/records?limit=10
Authorization: Bearer <token>
```

### 获取排行榜

```
GET /api/games/snake/leaderboard?limit=100
Authorization: Bearer <token>
```

## 索引优化

### game_records 集合

```javascript
db.game_records.createIndex({ userId: 1, playedAt: -1 })
db.game_records.createIndex({ gameType: 1, score: -1 })
```

### snake_details 集合

```javascript
db.snake_details.createIndex({ recordId: 1 }, { unique: true })
```

## 数据查询示例

### 查询用户最高分

```javascript
db.game_records.find({ 
  userId: "user123",
  gameType: "SNAKE"
}).sort({ score: -1 }).limit(1)
```

### 查询排行榜（带详情）

```javascript
// 1. 查询 game_records
const records = db.game_records.find({ gameType: "SNAKE" })
  .sort({ score: -1 })
  .limit(100)

// 2. 根据 recordId 批量查询 snake_details
const recordIds = records.map(r => r._id)
const details = db.snake_details.find({ recordId: { $in: recordIds } })

// 3. 前端合并数据
```

## 数据校验

### 后端校验（Spring Validation）

```java
@NotNull(message = "Score cannot be null")
@Min(value = 0, message = "Score must be non-negative")
private Integer score;

@NotNull(message = "Final length cannot be null")
@Min(value = 1, message = "Final length must be at least 1")
private Integer finalLength;
```

### 前端校验（TypeScript）

```typescript
// 在提交前检查数据完整性
if (!finalHeadPosition || finalLength < 1 || score < 0) {
  throw new Error("Invalid game data");
}
```

## 性能优化建议

1. **索引优化**：为常用查询字段创建索引
2. **数据分页**：排行榜和历史记录使用分页
3. **批量查询**：使用 `$in` 批量查询详情
4. **缓存策略**：热门排行榜可以缓存 5-10 分钟
5. **数据归档**：定期归档旧数据到历史表
