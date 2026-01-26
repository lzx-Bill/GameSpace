// MongoDB 测试数据生成脚本
// 用于生成贪吃蛇游戏的示例数据
// 执行方式: mongo < sample-data.js

use gamespace;

print("Generating sample game data...\n");

// 示例用户ID（需要替换为实际的用户ID）
const sampleUserIds = [
  "user_001",
  "user_002",
  "user_003",
  "user_004",
  "user_005"
];

// 难度级别
const difficulties = ["EASY", "MEDIUM", "HARD"];

// 结束原因
const endReasons = ["WALL_COLLISION", "SELF_COLLISION", "MANUAL_QUIT"];

// 生成随机整数
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// 生成随机元素
function randomElement(array) {
  return array[randomInt(0, array.length - 1)];
}

// 生成随机日期（最近30天）
function randomDate() {
  const now = new Date();
  const daysAgo = randomInt(0, 30);
  const date = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
  return date;
}

// 生成游戏记录
function generateGameRecord(userId) {
  const difficulty = randomElement(difficulties);
  const endReason = randomElement(endReasons);
  
  // 根据难度调整分数范围
  let scoreMultiplier = 1;
  if (difficulty === "MEDIUM") scoreMultiplier = 1.5;
  if (difficulty === "HARD") scoreMultiplier = 2;
  
  const foodEaten = randomInt(5, 50);
  const score = Math.floor(foodEaten * 10 * scoreMultiplier);
  const finalLength = 3 + foodEaten;
  const maxCombo = randomInt(1, Math.min(15, foodEaten));
  const totalMoves = finalLength * randomInt(8, 15);
  const duration = totalMoves * randomInt(150, 300);
  
  return {
    userId: userId,
    gameType: "SNAKE",
    score: score,
    duration: duration,
    playedAt: randomDate(),
    createdAt: new Date(),
    updatedAt: new Date(),
    detail: {
      finalLength: finalLength,
      foodEaten: foodEaten,
      maxCombo: maxCombo,
      difficulty: difficulty,
      gridSize: 20,
      finalHeadPosition: {
        x: randomInt(0, 19),
        y: randomInt(0, 19)
      },
      endReason: endReason,
      totalMoves: totalMoves
    }
  };
}

// 生成数据
let totalRecords = 0;
let totalDetails = 0;

for (let userId of sampleUserIds) {
  const gamesPerUser = randomInt(10, 30);
  
  print(`Generating ${gamesPerUser} games for ${userId}...`);
  
  for (let i = 0; i < gamesPerUser; i++) {
    const gameData = generateGameRecord(userId);
    
    // 插入游戏记录
    const recordResult = db.game_records.insertOne({
      userId: gameData.userId,
      gameType: gameData.gameType,
      score: gameData.score,
      duration: gameData.duration,
      playedAt: gameData.playedAt,
      createdAt: gameData.createdAt,
      updatedAt: gameData.updatedAt
    });
    
    const recordId = recordResult.insertedId.toString();
    totalRecords++;
    
    // 插入游戏详情
    db.snake_details.insertOne({
      recordId: recordId,
      finalLength: gameData.detail.finalLength,
      foodEaten: gameData.detail.foodEaten,
      maxCombo: gameData.detail.maxCombo,
      difficulty: gameData.detail.difficulty,
      gridSize: gameData.detail.gridSize,
      finalHeadPosition: gameData.detail.finalHeadPosition,
      endReason: gameData.detail.endReason,
      totalMoves: gameData.detail.totalMoves
    });
    totalDetails++;
  }
}

print(`\n============================================`);
print(`Sample data generation completed!`);
print(`============================================`);
print(`Total game records: ${totalRecords}`);
print(`Total game details: ${totalDetails}`);
print(`Users: ${sampleUserIds.length}`);
print(`============================================\n`);

// 显示一些统计信息
print("Statistics:");
print("------------------------------------------");

print(`\nTotal games by difficulty:`);
db.snake_details.aggregate([
  { $group: { _id: "$difficulty", count: { $sum: 1 } } },
  { $sort: { _id: 1 } }
]).forEach(doc => {
  print(`  ${doc._id}: ${doc.count}`);
});

print(`\nTotal games by end reason:`);
db.snake_details.aggregate([
  { $group: { _id: "$endReason", count: { $sum: 1 } } },
  { $sort: { _id: 1 } }
]).forEach(doc => {
  print(`  ${doc._id}: ${doc.count}`);
});

print(`\nTop 5 highest scores:`);
db.game_records.find({ gameType: "SNAKE" })
  .sort({ score: -1 })
  .limit(5)
  .forEach(doc => {
    print(`  User: ${doc.userId}, Score: ${doc.score}`);
  });

print(`\nTop 5 longest snakes:`);
db.snake_details.find()
  .sort({ finalLength: -1 })
  .limit(5)
  .forEach(doc => {
    print(`  Record ID: ${doc.recordId}, Length: ${doc.finalLength}`);
  });

print("\n============================================");
print("Sample data is ready for testing!");
print("============================================");
