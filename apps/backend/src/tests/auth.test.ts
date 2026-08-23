import { describe, it, expect, beforeAll } from "vitest";
import { app } from "../app.js";
import { getDb } from "../db/index.js";

describe("Auth & Users API", () => {
  beforeAll(() => {
    // 确保数据库初始化
    getDb();
  });

  const testUser = {
    username: `test_user_${Date.now()}`,
    password: "password123"
  };
  let token = "";

  it("should register a new user", async () => {
    const res = await app.request("/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(testUser)
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.token).toBeDefined();
    expect(typeof data.token).toBe("string");
  });

  it("should reject duplicate username", async () => {
    const res = await app.request("/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(testUser)
    });

    expect(res.status).toBe(400);
    const data = (await res.json()) as any;
    expect(data.message).toContain("already exists");
  });

  it("should login with correct credentials", async () => {
    const res = await app.request("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(testUser)
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.token).toBeDefined();
    token = data.token;
  });

  it("should fail login with wrong password", async () => {
    const res = await app.request("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: testUser.username, password: "wrongpassword" })
    });

    expect(res.status).toBe(400);
  });

  it("should fetch user profile with token", async () => {
    const res = await app.request("/api/users/profile", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` }
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.username).toBe(testUser.username);
  });

  it("should update user profile", async () => {
    const res = await app.request("/api/users/profile", {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        nickname: "ProGamer",
        bio: "Master of arcade games"
      })
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.nickname).toBe("ProGamer");
    expect(data.bio).toBe("Master of arcade games");
  });
});
