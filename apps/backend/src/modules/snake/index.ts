import { Hono } from "hono";
import { z } from "zod";
import { v4 as uuidv4 } from "uuid";
import { getDb } from "../../db/index.js";
import { authMiddleware, getCurrentUserId } from "../../middleware/auth.js";

const snakeRouter = new Hono();

snakeRouter.use("/*", authMiddleware);

function formatSnakeDetail(r: any) {
  return {
    id: r.id,
    recordId: r.record_id,
    finalLength: r.final_length,
    foodEaten: r.food_eaten,
    maxCombo: r.max_combo,
    difficulty: r.difficulty,
    gridSize: r.grid_size,
    finalHeadPosition: {
      x: r.head_x,
      y: r.head_y
    },
    endReason: r.end_reason,
    totalMoves: r.total_moves
  };
}

const snakeRecordSchema = z.object({
  score: z.number().int().min(0).default(0),
  duration: z.number().int().min(0).default(0),
  finalLength: z.number().int().min(0).default(3),
  foodEaten: z.number().int().min(0).default(0),
  maxCombo: z.number().int().min(0).default(0),
  difficulty: z.string().default("MEDIUM"),
  gridSize: z.number().int().default(20),
  finalHeadPosition: z
    .object({
      x: z.number().int().default(0),
      y: z.number().int().default(0)
    })
    .default({ x: 0, y: 0 }),
  endReason: z.string().default("WALL_COLLISION"),
  totalMoves: z.number().int().min(0).default(0)
});

// POST /api/games/snake/records
snakeRouter.post("/records", async (c) => {
  const userId = getCurrentUserId(c);
  const body = await c.req.json().catch(() => ({}));
  const parsed = snakeRecordSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ message: parsed.error.errors[0]?.message || "Validation error" }, 400);
  }

  const {
    score,
    duration,
    finalLength,
    foodEaten,
    maxCombo,
    difficulty,
    gridSize,
    finalHeadPosition,
    endReason,
    totalMoves
  } = parsed.data;

  const db = getDb();
  const recordId = uuidv4();
  const detailId = uuidv4();
  const now = new Date().toISOString();

  const insertTx = db.transaction(() => {
    db.prepare(
      `INSERT INTO game_records (id, user_id, game_type, score, duration, extra_data, played_at, created_at, updated_at)
       VALUES (?, ?, 'SNAKE', ?, ?, ?, ?, ?, ?)`
    ).run(recordId, userId, score, duration, JSON.stringify(parsed.data), now, now, now);

    db.prepare(
      `INSERT INTO snake_details (id, record_id, final_length, food_eaten, max_combo, difficulty, grid_size, head_x, head_y, end_reason, total_moves)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      detailId,
      recordId,
      finalLength,
      foodEaten,
      maxCombo,
      difficulty,
      gridSize,
      finalHeadPosition.x,
      finalHeadPosition.y,
      endReason,
      totalMoves
    );
  });

  insertTx();

  return c.json(
    {
      id: recordId,
      userId,
      score,
      duration,
      playedAt: now,
      finalLength,
      foodEaten,
      maxCombo,
      difficulty,
      gridSize,
      finalHeadPosition,
      endReason,
      totalMoves
    },
    201
  );
});

// GET /api/games/snake/records/:recordId/detail
snakeRouter.get("/records/:recordId/detail", (c) => {
  const userId = getCurrentUserId(c);
  const recordId = c.req.param("recordId");
  const db = getDb();

  const record = db.prepare("SELECT * FROM game_records WHERE id = ? AND user_id = ?").get(recordId, userId);
  if (!record) {
    return c.json({ message: "Game detail not found" }, 404);
  }

  const detail = db.prepare("SELECT * FROM snake_details WHERE record_id = ?").get(recordId) as any;
  if (!detail) {
    return c.json({ message: "Game detail not found" }, 404);
  }

  return c.json(formatSnakeDetail(detail));
});

// GET /api/games/snake/records
snakeRouter.get("/records", (c) => {
  const userId = getCurrentUserId(c);
  const limit = Math.max(1, parseInt(c.req.query("limit") || "10", 10));
  const db = getDb();

  const rows = db.prepare(
    `SELECT g.id, g.user_id, g.score, g.duration, g.played_at,
            d.final_length, d.food_eaten, d.max_combo, d.difficulty, d.grid_size,
            d.head_x, d.head_y, d.end_reason, d.total_moves
     FROM game_records g
     LEFT JOIN snake_details d ON g.id = d.record_id
     WHERE g.user_id = ? AND g.game_type = 'SNAKE'
     ORDER BY g.played_at DESC
     LIMIT ?`
  ).all(userId, limit) as any[];

  const result = rows.map((r) => ({
    id: r.id,
    userId: r.user_id,
    score: r.score ?? 0,
    duration: r.duration ?? 0,
    playedAt: r.played_at,
    finalLength: r.final_length ?? 3,
    foodEaten: r.food_eaten ?? 0,
    maxCombo: r.max_combo ?? 0,
    difficulty: r.difficulty || "MEDIUM",
    gridSize: r.grid_size ?? 20,
    finalHeadPosition: {
      x: r.head_x ?? 0,
      y: r.head_y ?? 0
    },
    endReason: r.end_reason || "WALL_COLLISION",
    totalMoves: r.total_moves ?? 0
  }));

  return c.json(result);
});

// GET /api/games/snake/leaderboard
snakeRouter.get("/leaderboard", (c) => {
  const limit = Math.max(1, parseInt(c.req.query("limit") || "100", 10));
  const db = getDb();

  const rows = db.prepare(
    `SELECT g.id, g.user_id, g.score, g.duration, g.played_at,
            d.final_length, d.food_eaten, d.max_combo, d.difficulty, d.grid_size,
            d.head_x, d.head_y, d.end_reason, d.total_moves
     FROM game_records g
     LEFT JOIN snake_details d ON g.id = d.record_id
     WHERE g.game_type = 'SNAKE'
     ORDER BY g.score DESC, g.played_at ASC
     LIMIT ?`
  ).all(limit) as any[];

  const result = rows.map((r) => ({
    id: r.id,
    userId: r.user_id,
    score: r.score ?? 0,
    duration: r.duration ?? 0,
    playedAt: r.played_at,
    finalLength: r.final_length ?? 3,
    foodEaten: r.food_eaten ?? 0,
    maxCombo: r.max_combo ?? 0,
    difficulty: r.difficulty || "MEDIUM",
    gridSize: r.grid_size ?? 20,
    finalHeadPosition: {
      x: r.head_x ?? 0,
      y: r.head_y ?? 0
    },
    endReason: r.end_reason || "WALL_COLLISION",
    totalMoves: r.total_moves ?? 0
  }));

  return c.json(result);
});

// GET /api/games/snake/stats
snakeRouter.get("/stats", (c) => {
  const userId = getCurrentUserId(c);
  const db = getDb();

  const stats = db.prepare(
    `SELECT MAX(score) as highScore, COUNT(*) as totalGames
     FROM game_records
     WHERE user_id = ? AND game_type = 'SNAKE'`
  ).get(userId) as any;

  return c.json({
    highScore: stats?.highScore ?? 0,
    totalGames: stats?.totalGames ?? 0
  });
});

// GET /api/games/snake/leaderboard/combo
snakeRouter.get("/leaderboard/combo", (c) => {
  const db = getDb();
  const rows = db.prepare(
    "SELECT * FROM snake_details ORDER BY max_combo DESC LIMIT 10"
  ).all() as any[];
  return c.json(rows.map(formatSnakeDetail));
});

// GET /api/games/snake/leaderboard/length
snakeRouter.get("/leaderboard/length", (c) => {
  const db = getDb();
  const rows = db.prepare(
    "SELECT * FROM snake_details ORDER BY final_length DESC LIMIT 10"
  ).all() as any[];
  return c.json(rows.map(formatSnakeDetail));
});

// GET /api/games/snake/analytics/difficulty
snakeRouter.get("/analytics/difficulty", (c) => {
  const db = getDb();
  const easy = (db.prepare("SELECT COUNT(*) as c FROM snake_details WHERE difficulty = 'EASY'").get() as any)?.c || 0;
  const medium = (db.prepare("SELECT COUNT(*) as c FROM snake_details WHERE difficulty = 'MEDIUM'").get() as any)?.c || 0;
  const hard = (db.prepare("SELECT COUNT(*) as c FROM snake_details WHERE difficulty = 'HARD'").get() as any)?.c || 0;

  return c.json({
    EASY: easy,
    MEDIUM: medium,
    HARD: hard
  });
});

// GET /api/games/snake/analytics/end-reason
snakeRouter.get("/analytics/end-reason", (c) => {
  const db = getDb();
  const wall = (db.prepare("SELECT COUNT(*) as c FROM snake_details WHERE end_reason = 'WALL_COLLISION'").get() as any)?.c || 0;
  const self = (db.prepare("SELECT COUNT(*) as c FROM snake_details WHERE end_reason = 'SELF_COLLISION'").get() as any)?.c || 0;
  const manual = (db.prepare("SELECT COUNT(*) as c FROM snake_details WHERE end_reason = 'MANUAL_QUIT'").get() as any)?.c || 0;

  return c.json({
    WALL_COLLISION: wall,
    SELF_COLLISION: self,
    MANUAL_QUIT: manual
  });
});

export { snakeRouter };
