# 贪吃蛇游戏数据模型

## 数据库设计

采用**混合模式**：通用记录 + 游戏专属详情

### 1. 通用游戏记录（game_records 表）

存储在 `games` 模块，所有游戏共用。

```typescript
{
  id: String,              // UUID 主键
  userId: String,          // 用户ID
  gameType: String,        // 游戏类型：SNAKE
  score: Number,           // 最终分数
  duration: Number,        // 游戏时长（秒）
  playedAt: LocalDateTime, // 游戏时间
  createdAt: LocalDateTime,// 创建时间
  updatedAt: LocalDateTime // 更新时间
}
```

### 2. 贪吃蛇详情（snake_details 表）

存储在 `games` 模块，贪吃蛇专属。

```typescript
{
  id: String,                       // UUID 主键
  recordId: String,                 // 关联的游戏记录ID (唯一索引)
  finalLength: Number,              // 最终蛇的长度
  foodEaten: Number,                // 吃掉的食物数量
  maxCombo: Number,                 // 最高连击数
  difficulty: String,               // 游戏难度：EASY, MEDIUM, HARD
  gridSize: Number,                 // 地图大小
  finalHeadPosition: {              // 蛇头最终位置 (嵌入列: head_x, head_y)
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
@Entity
@Table(name = "snake_details")
public class SnakeGameDetail {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    
    @Column(nullable = false, unique = true)
    private String recordId;
    private Integer finalLength;
    private Integer foodEaten;
    private Integer maxCombo;
    private String difficulty;
    private Integer gridSize;
    
    @Embedded
    private Position finalHeadPosition;
    private String endReason;
    private Integer totalMoves;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @Embeddable
    public static class Position {
        @Column(name = "head_x")
        private Integer x;
        @Column(name = "head_y")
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

- `game_records` 表：`(user_id, played_at)` 复合索引，`(game_type, score)` 复合索引
- `snake_details` 表：`record_id` 唯一索引，`difficulty` 索引，`end_reason` 索引

## 数据查询示例 (SQL)

### 查询用户最高分

```sql
SELECT * FROM game_records 
WHERE user_id = 'user123' AND game_type = 'SNAKE' 
ORDER BY score DESC LIMIT 1;
```

### 查询最高连击详情

```sql
SELECT * FROM snake_details 
ORDER BY max_combo DESC LIMIT 10;
```

## 数据校验

### 后端校验（TypeScript）

```typescript
if (typeof body.score !== "number" || body.score < 0) {
  return c.json({ error: "VALIDATION_FAILED", message: "Score must be non-negative" }, 400);
}
if (typeof body.finalLength !== "number" || body.finalLength < 1) {
  return c.json({ error: "VALIDATION_FAILED", message: "Final length must be at least 1" }, 400);
}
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
