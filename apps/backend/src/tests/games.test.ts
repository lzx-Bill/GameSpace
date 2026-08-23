import { describe, it, expect, beforeAll } from "vitest";
import { app } from "../app.js";
import { getDb } from "../db/index.js";

describe("Games & Snake API", () => {
  let token = "";

  beforeAll(async () => {
    getDb();
    const user = { username: `game_player_${Date.now()}`, password: "password123" };
    const res = await app.request("/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(user)
    });
    const data = (await res.json()) as any;
    token = data.token;
  });

  it("should submit a generic game record (e.g. TETRIS)", async () => {
    const res = await app.request("/api/games/records", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        gameType: "TETRIS",
        score: 1500,
        duration: 120,
        extraData: { lines: 15, level: 3 }
      })
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.id).toBeDefined();
    expect(data.gameType).toBe("TETRIS");
    expect(data.score).toBe(1500);
  });

  let snakeRecordId = "";

  it("should submit a specialized Snake game record", async () => {
    const res = await app.request("/api/games/snake/records", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        score: 300,
        duration: 45,
        finalLength: 12,
        foodEaten: 9,
        maxCombo: 4,
        difficulty: "MEDIUM",
        gridSize: 20,
        finalHeadPosition: { x: 10, y: 15 },
        endReason: "WALL_COLLISION",
        totalMoves: 180
      })
    });

    expect(res.status).toBe(201);
    const data = (await res.json()) as any;
    expect(data.id).toBeDefined();
    expect(data.finalLength).toBe(12);
    expect(data.maxCombo).toBe(4);
    snakeRecordId = data.id;
  });

  it("should fetch snake record detail", async () => {
    const res = await app.request(`/api/games/snake/records/${snakeRecordId}/detail`, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` }
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.recordId).toBe(snakeRecordId);
    expect(data.finalLength).toBe(12);
  });

  it("should fetch snake leaderboard, stats, and analytics", async () => {
    const statsRes = await app.request("/api/games/snake/stats", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` }
    });
    expect(statsRes.status).toBe(200);
    const stats = (await statsRes.json()) as any;
    expect(stats.totalGames).toBeGreaterThanOrEqual(1);

    const comboRes = await app.request("/api/games/snake/leaderboard/combo", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` }
    });
    expect(comboRes.status).toBe(200);

    const diffRes = await app.request("/api/games/snake/analytics/difficulty", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` }
    });
    expect(diffRes.status).toBe(200);
    const diff = (await diffRes.json()) as any;
    expect(diff.MEDIUM).toBeGreaterThanOrEqual(1);
  });

  it("should fetch user played games aggregation and global stats", async () => {
    const playedRes = await app.request("/api/games/played", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` }
    });
    expect(playedRes.status).toBe(200);
    const played = (await playedRes.json()) as any[];
    expect(played.length).toBeGreaterThanOrEqual(2); // TETRIS & SNAKE

    const statsRes = await app.request("/api/games/stats", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` }
    });
    expect(statsRes.status).toBe(200);
    const stats = (await statsRes.json()) as any;
    expect(stats.totalGamesPlayed).toBeGreaterThanOrEqual(2);
    expect(stats.uniqueGamesCount).toBeGreaterThanOrEqual(2);
  });

  it("should fetch paginated game records", async () => {
    const res = await app.request("/api/games/records?page=0&size=10", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` }
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.content).toBeDefined();
    expect(Array.isArray(data.content)).toBe(true);
    expect(data.totalElements).toBeGreaterThanOrEqual(2);
    expect(data.totalPages).toBeGreaterThanOrEqual(1);
  });
});
