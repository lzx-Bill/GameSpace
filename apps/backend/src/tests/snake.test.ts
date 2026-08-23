import { describe, it, expect, beforeAll } from "vitest";
import { app } from "../app.js";
import { getDb } from "../db/index.js";
import { parseLimit } from "../modules/snake/index.js";

describe("Snake API", () => {
  let token = "";
  let recordId = "";

  it("should parse limit query with defaults and bounds", () => {
    expect(parseLimit(undefined, 10)).toBe(10);
    expect(parseLimit("0", 10)).toBe(10);
    expect(parseLimit("invalid", 10)).toBe(10);
    expect(parseLimit("5", 10)).toBe(5);
    expect(parseLimit("200", 10)).toBe(100);
  });

  beforeAll(async () => {
    getDb();
    const user = { username: `snake_user_${Date.now()}`, password: "password123" };
    const res = await app.request("/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(user)
    });
    const data = (await res.json()) as any;
    token = data.token;
  });

  it("should reject snake record with invalid payload", async () => {
    const res = await app.request("/api/games/snake/records", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ score: "not-a-number" })
    });
    expect(res.status).toBe(400);
  });

  it("should submit a specialized Snake game record", async () => {
    const res = await app.request("/api/games/snake/records", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        score: 450,
        duration: 65,
        finalLength: 12,
        foodEaten: 9,
        maxCombo: 4,
        difficulty: "EASY",
        gridSize: 20,
        finalHeadPosition: { x: 5, y: 10 },
        endReason: "WALL_COLLISION",
        totalMoves: 150
      })
    });

    expect(res.status).toBe(201);
    const data = (await res.json()) as any;
    expect(data.id).toBeDefined();
    expect(data.score).toBe(450);
    expect(data.difficulty).toBe("EASY");
    recordId = data.id;

    // 提交第二个不同难度的记录以充实 analytics
    await app.request("/api/games/snake/records", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        score: 800,
        duration: 90,
        finalLength: 18,
        foodEaten: 15,
        maxCombo: 7,
        difficulty: "HARD",
        gridSize: 25,
        finalHeadPosition: { x: 12, y: 14 },
        endReason: "SELF_COLLISION",
        totalMoves: 280
      })
    });

    // 提交第三个 manual quit 记录
    await app.request("/api/games/snake/records", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        score: 100,
        duration: 20,
        difficulty: "MEDIUM",
        endReason: "MANUAL_QUIT"
      })
    });
  });

  it("should fetch snake record detail by recordId", async () => {
    const res = await app.request(`/api/games/snake/records/${recordId}/detail`, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` }
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.recordId).toBe(recordId);
    expect(data.finalLength).toBe(12);
    expect(data.endReason).toBe("WALL_COLLISION");
  });

  it("should return 404 when snake record detail does not exist", async () => {
    const res1 = await app.request("/api/games/snake/records/non-existent-id-999/detail", {
      headers: { Authorization: `Bearer ${token}` }
    });
    expect(res1.status).toBe(404);

    // 创建一条通用游戏记录（无 snake_detail）并尝试查询其 snake 详情
    const genRes = await app.request("/api/games/records", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ gameType: "SNAKE", score: 50 })
    });
    const genData = (await genRes.json()) as any;

    const res2 = await app.request(`/api/games/snake/records/${genData.id}/detail`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    expect(res2.status).toBe(404);
    const data2 = (await res2.json()) as any;
    expect(data2.message).toBe("Game detail not found");
  });

  it("should fetch snake records list", async () => {
    const res = await app.request("/api/games/snake/records?limit=5", {
      headers: { Authorization: `Bearer ${token}` }
    });
    expect(res.status).toBe(200);
    const list = (await res.json()) as any[];
    expect(list.length).toBeGreaterThanOrEqual(3);
    expect(list[0].difficulty).toBeDefined();
  });

  it("should fetch snake score leaderboard", async () => {
    const res = await app.request("/api/games/snake/leaderboard?limit=10", {
      headers: { Authorization: `Bearer ${token}` }
    });
    expect(res.status).toBe(200);
    const list = (await res.json()) as any[];
    expect(list.length).toBeGreaterThanOrEqual(3);
    expect(list[0].score).toBeGreaterThanOrEqual(list[1].score);
  });

  it("should fetch snake stats, combo and length leaderboards", async () => {
    const statsRes = await app.request("/api/games/snake/stats", {
      headers: { Authorization: `Bearer ${token}` }
    });
    expect(statsRes.status).toBe(200);
    const stats = (await statsRes.json()) as any;
    expect(stats.highScore).toBeGreaterThanOrEqual(800);
    expect(stats.totalGames).toBeGreaterThanOrEqual(3);

    // 全新用户的 stats 测试
    const freshUser = { username: `fresh_snake_${Date.now()}`, password: "password123" };
    const freshRes = await app.request("/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(freshUser)
    });
    const freshToken = ((await freshRes.json()) as any).token;
    const freshStatsRes = await app.request("/api/games/snake/stats", {
      headers: { Authorization: `Bearer ${freshToken}` }
    });
    expect(freshStatsRes.status).toBe(200);
    const freshStats = (await freshStatsRes.json()) as any;
    expect(freshStats.highScore).toBe(0);
    expect(freshStats.totalGames).toBe(0);

    const comboRes = await app.request("/api/games/snake/leaderboard/combo", {
      headers: { Authorization: `Bearer ${token}` }
    });
    expect(comboRes.status).toBe(200);
    const comboList = (await comboRes.json()) as any[];
    expect(comboList.length).toBeGreaterThanOrEqual(3);

    const lenRes = await app.request("/api/games/snake/leaderboard/length", {
      headers: { Authorization: `Bearer ${token}` }
    });
    expect(lenRes.status).toBe(200);
    const lenList = (await lenRes.json()) as any[];
    expect(lenList.length).toBeGreaterThanOrEqual(3);
  });

  it("should fetch snake analytics for difficulty and end-reason", async () => {
    const diffRes = await app.request("/api/games/snake/analytics/difficulty", {
      headers: { Authorization: `Bearer ${token}` }
    });
    expect(diffRes.status).toBe(200);
    const diffData = (await diffRes.json()) as any;
    expect(diffData.EASY).toBeGreaterThanOrEqual(1);
    expect(diffData.MEDIUM).toBeGreaterThanOrEqual(1);
    expect(diffData.HARD).toBeGreaterThanOrEqual(1);

    const reasonRes = await app.request("/api/games/snake/analytics/end-reason", {
      headers: { Authorization: `Bearer ${token}` }
    });
    expect(reasonRes.status).toBe(200);
    const reasonData = (await reasonRes.json()) as any;
    expect(reasonData.WALL_COLLISION).toBeGreaterThanOrEqual(1);
    expect(reasonData.SELF_COLLISION).toBeGreaterThanOrEqual(1);
    expect(reasonData.MANUAL_QUIT).toBeGreaterThanOrEqual(1);
  });
});
