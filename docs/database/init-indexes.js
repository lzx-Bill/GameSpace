// MongoDB 索引初始化脚本
// 用于手动创建游戏数据库的索引
// 执行方式: mongo < init-indexes.js

use gamespace;

// ============================================
// 1. game_records 集合索引
// ============================================

print("Creating indexes for game_records collection...");

// 用户历史查询索引（用户ID + 游戏时间降序）
db.game_records.createIndex(
  { userId: 1, playedAt: -1 },
  { name: "user_played_idx" }
);
print("✓ Created index: user_played_idx");

// 排行榜查询索引（游戏类型 + 分数降序）
db.game_records.createIndex(
  { gameType: 1, score: -1 },
  { name: "game_score_idx" }
);
print("✓ Created index: game_score_idx");

// 用户快速查询索引
db.game_records.createIndex(
  { userId: 1 },
  { name: "user_idx" }
);
print("✓ Created index: user_idx");

// 游戏时间索引（用于时间范围查询）
db.game_records.createIndex(
  { playedAt: -1 },
  { name: "played_at_idx" }
);
print("✓ Created index: played_at_idx");

// ============================================
// 2. snake_details 集合索引
// ============================================

print("\nCreating indexes for snake_details collection...");

// 关联查询唯一索引（recordId）
db.snake_details.createIndex(
  { recordId: 1 },
  { name: "record_id_unique_idx", unique: true }
);
print("✓ Created unique index: record_id_unique_idx");

// 难度统计索引
db.snake_details.createIndex(
  { difficulty: 1 },
  { name: "difficulty_idx" }
);
print("✓ Created index: difficulty_idx");

// 结束原因分析索引
db.snake_details.createIndex(
  { endReason: 1 },
  { name: "end_reason_idx" }
);
print("✓ Created index: end_reason_idx");

// 最高连击排行索引
db.snake_details.createIndex(
  { maxCombo: -1 },
  { name: "max_combo_idx" }
);
print("✓ Created index: max_combo_idx");

// 最长蛇长度排行索引
db.snake_details.createIndex(
  { finalLength: -1 },
  { name: "final_length_idx" }
);
print("✓ Created index: final_length_idx");

// ============================================
// 验证索引创建
// ============================================

print("\n============================================");
print("Verifying indexes...");
print("============================================\n");

print("game_records indexes:");
printjson(db.game_records.getIndexes());

print("\nsnake_details indexes:");
printjson(db.snake_details.getIndexes());

print("\n============================================");
print("Index creation completed successfully!");
print("============================================");
