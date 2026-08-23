import { describe, it, expect, beforeAll } from "vitest";
import { app } from "../app.js";
import { getDb } from "../db/index.js";
import { parsePagination } from "../modules/games/index.js";

describe("Games API", () => {
  let token = "";
  let freshUserToken = "";

  it("should parse pagination query with defaults and fallbacks", () => {
    expect(parsePagination(undefined, undefined)).toEqual({ page: 0, size: 10, offset: 0 });
    expect(parsePagination("-5", "0")).toEqual({ page: 0, size: 10, offset: 0 });
    expect(parsePagination("abc", "xyz")).toEqual({ page: 0, size: 10, offset: 0 });
    expect(parsePagination("2", "500")).toEqual({ page: 2, size: 100, offset: 200 });
  });

  beforeAll(async () => {
    getDb();
    const user = { username: `game_user_${Date.now()}`, password: "password123" };
    const res = await app.request("/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(user)
    });
    const data = (await res.json()) as any;
    token = data.token;

    // 创建一个没有任何战绩的全新用户
    const freshUser = { username: `fresh_user_${Date.now()}`, password: "password123" };
    const freshRes = await app.request("/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(freshUser)
    });
    freshUserToken = ((await freshRes.json()) as any).token;
  });

  it("should return empty stats and records for fresh user", async () => {
    const statsRes = await app.request("/api/games/stats", {
      headers: { Authorization: `Bearer ${freshUserToken}` }
    });
    expect(statsRes.status).toBe(200);
    const stats = (await statsRes.json()) as any;
    expect(stats.totalGamesPlayed).toBe(0);
    expect(stats.totalPlayTime).toBe(0);
    expect(stats.highestScore).toBe(0);
    expect(stats.uniqueGamesCount).toBe(0);

    const recsRes = await app.request("/api/games/records", {
      headers: { Authorization: `Bearer ${freshUserToken}` }
    });
    expect(recsRes.status).toBe(200);
    const recs = (await recsRes.json()) as any;
    expect(recs.totalElements).toBe(0);
    expect(recs.totalPages).toBe(0);
    expect(recs.content).toEqual([]);

    const typeRecs = await app.request("/api/games/records/TETRIS", {
      headers: { Authorization: `Bearer ${freshUserToken}` }
    });
    expect(typeRecs.status).toBe(200);
    const typeData = (await typeRecs.json()) as any;
    expect(typeData.totalElements).toBe(0);
  });

  it("should reject submit game record with invalid body", async () => {
    const res = await app.request("/api/games/records", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ gameType: "", score: -1 })
    });
    expect(res.status).toBe(400);
  });

  it("should submit a generic game record with extraData as object and as string", async () => {
    const res1 = await app.request("/api/games/records", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        gameType: "TETRIS",
        score: 1250,
        duration: 180,
        extraData: { level: 5, lines: 24 }
      })
    });
    expect(res1.status).toBe(200);
    const data1 = (await res1.json()) as any;
    expect(data1.gameType).toBe("TETRIS");
    expect(data1.score).toBe(1250);

    const res2 = await app.request("/api/games/records", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        gameType: "2048",
        score: 2048,
        duration: 120,
        extraData: "moves:50,maxTile:2048"
      })
    });
    expect(res2.status).toBe(200);
    const data2 = (await res2.json()) as any;
    expect(data2.gameType).toBe("2048");

    const res3 = await app.request("/api/games/records", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        gameType: "FLAPPY",
        score: 100
      })
    });
    expect(res3.status).toBe(200);
    const data3 = (await res3.json()) as any;
    expect(data3.extraData).toBeNull();
  });

  it("should fetch paginated game records and single gameType records", async () => {
    const res = await app.request("/api/games/records?page=0&size=10", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` }
    });
    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.totalElements).toBeGreaterThanOrEqual(2);
    expect(data.content.length).toBeGreaterThanOrEqual(2);

    const typeRes = await app.request("/api/games/records/TETRIS?page=0&size=5", {
      headers: { Authorization: `Bearer ${token}` }
    });
    expect(typeRes.status).toBe(200);
    const typeData = (await typeRes.json()) as any;
    expect(typeData.totalElements).toBeGreaterThanOrEqual(1);
    expect(typeData.content[0].gameType).toBe("TETRIS");
  });

  it("should fetch user played games aggregation and global stats", async () => {
    const playedRes = await app.request("/api/games/played", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` }
    });
    expect(playedRes.status).toBe(200);
    const played = (await playedRes.json()) as any[];
    expect(played.length).toBeGreaterThanOrEqual(2);

    const statsRes = await app.request("/api/games/stats", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` }
    });
    expect(statsRes.status).toBe(200);
    const stats = (await statsRes.json()) as any;
    expect(stats.totalGamesPlayed).toBeGreaterThanOrEqual(2);
    expect(stats.highestScore).toBeGreaterThanOrEqual(2048);
    expect(stats.uniqueGamesCount).toBeGreaterThanOrEqual(2);
  });
});
