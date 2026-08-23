import { Hono } from "hono";
import { z } from "zod";
import { v4 as uuidv4 } from "uuid";
import { getDb } from "../../db/index.js";
import { authMiddleware, getCurrentUserId } from "../../middleware/auth.js";

const gamesRouter = new Hono();

gamesRouter.use("/*", authMiddleware);

function formatGameRecord(r: any) {
  return {
    id: r.id,
    userId: r.user_id,
    gameType: r.game_type,
    score: r.score,
    duration: r.duration,
    extraData: r.extra_data || null,
    playedAt: r.played_at,
    createdAt: r.created_at,
    updatedAt: r.updated_at
  };
}

function toPageResponse<T>(items: T[], totalElements: number, page: number, size: number) {
  const totalPages = Math.ceil(totalElements / size);
  return {
    content: items,
    totalElements,
    totalPages,
    size,
    number: page
  };
}

export function parsePagination(queryPage?: string, querySize?: string) {
  const p = parseInt(queryPage || "0", 10);
  const s = parseInt(querySize || "10", 10);
  const page = Number.isFinite(p) && p >= 0 ? p : 0;
  const size = Number.isFinite(s) && s >= 1 ? Math.min(100, s) : 10;
  return { page, size, offset: page * size };
}

const submitRecordSchema = z.object({
  gameType: z.string().min(1, "Game type is required"),
  score: z.number().int().min(0).optional().default(0),
  duration: z.number().int().min(0).optional().default(0),
  extraData: z.union([z.string(), z.record(z.any())]).optional().nullable()
});

// POST /api/games/records
gamesRouter.post("/records", async (c) => {
  const userId = getCurrentUserId(c);
  const body = await c.req.json().catch(() => ({}));
  const parsed = submitRecordSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ message: parsed.error.errors[0].message }, 400);
  }

  const { gameType, score, duration, extraData } = parsed.data;
  const extraDataStr = extraData
    ? typeof extraData === "string"
      ? extraData
      : JSON.stringify(extraData)
    : null;

  const db = getDb();
  const id = uuidv4();
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO game_records (id, user_id, game_type, score, duration, extra_data, played_at, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, userId, gameType.toUpperCase(), score, duration, extraDataStr, now, now, now);

  const saved = db.prepare("SELECT * FROM game_records WHERE id = ?").get(id);
  return c.json(formatGameRecord(saved));
});

// GET /api/games/records
gamesRouter.get("/records", (c) => {
  const userId = getCurrentUserId(c);
  const { page, size, offset } = parsePagination(c.req.query("page"), c.req.query("size"));

  const db = getDb();
  const countRow = db.prepare("SELECT COUNT(*) as total FROM game_records WHERE user_id = ?").get(userId) as { total: number };
  const totalElements = countRow.total;

  const rows = db.prepare(
    `SELECT * FROM game_records
     WHERE user_id = ?
     ORDER BY played_at DESC
     LIMIT ? OFFSET ?`
  ).all(userId, size, offset) as any[];

  const items = rows.map(formatGameRecord);
  return c.json(toPageResponse(items, totalElements, page, size));
});

// GET /api/games/played
gamesRouter.get("/played", (c) => {
  const userId = getCurrentUserId(c);
  const db = getDb();

  const rows = db.prepare(
    `SELECT 
       game_type as gameType,
       MAX(score) as bestScore,
       COUNT(*) as totalPlays,
       SUM(duration) as totalDuration,
       MAX(played_at) as lastPlayedAt
     FROM game_records
     WHERE user_id = ?
     GROUP BY game_type
     ORDER BY MAX(played_at) DESC`
  ).all(userId) as any[];

  const result = rows.map((r) => ({
    gameType: r.gameType,
    bestScore: r.bestScore,
    totalPlays: r.totalPlays,
    totalDuration: r.totalDuration,
    lastPlayedAt: r.lastPlayedAt
  }));

  return c.json(result);
});

// GET /api/games/stats
gamesRouter.get("/stats", (c) => {
  const userId = getCurrentUserId(c);
  const db = getDb();

  const rows = db.prepare("SELECT game_type, score, duration FROM game_records WHERE user_id = ?").all(userId) as any[];
  if (rows.length === 0) {
    return c.json({
      totalGamesPlayed: 0,
      totalPlayTime: 0,
      highestScore: 0,
      uniqueGamesCount: 0
    });
  }

  const totalGamesPlayed = rows.length;
  const totalPlayTime = rows.reduce((sum, r) => sum + r.duration, 0);
  const highestScore = rows.reduce((max, r) => Math.max(max, r.score), 0);
  const uniqueGames = new Set(rows.map((r) => r.game_type));

  return c.json({
    totalGamesPlayed,
    totalPlayTime,
    highestScore,
    uniqueGamesCount: uniqueGames.size
  });
});

// GET /api/games/records/:gameType
gamesRouter.get("/records/:gameType", (c) => {
  const userId = getCurrentUserId(c);
  const gameType = c.req.param("gameType").toUpperCase();
  const { page, size, offset } = parsePagination(c.req.query("page"), c.req.query("size"));

  const db = getDb();
  const countRow = db.prepare(
    "SELECT COUNT(*) as total FROM game_records WHERE user_id = ? AND game_type = ?"
  ).get(userId, gameType) as { total: number };
  const totalElements = countRow.total;

  const rows = db.prepare(
    `SELECT * FROM game_records
     WHERE user_id = ? AND game_type = ?
     ORDER BY played_at DESC
     LIMIT ? OFFSET ?`
  ).all(userId, gameType, size, offset) as any[];

  const items = rows.map(formatGameRecord);
  return c.json(toPageResponse(items, totalElements, page, size));
});

export { gamesRouter };
