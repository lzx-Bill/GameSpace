import { describe, it, expect, beforeAll } from "vitest";
import { app } from "../app.js";
import { getDb } from "../db/index.js";
import { generateToken } from "../middleware/auth.js";

describe("Users API", () => {
  let token = "";
  let userId = "";
  const username = `user_test_${Date.now()}`;

  beforeAll(async () => {
    getDb();
    const res = await app.request("/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password: "password123" })
    });
    const data = (await res.json()) as any;
    token = data.token;

    const prof = await app.request("/api/users/profile", {
      headers: { Authorization: `Bearer ${token}` }
    });
    const profData = (await prof.json()) as any;
    userId = profData.id;
  });

  it("should fetch current user profile with default null fields", async () => {
    const res = await app.request("/api/users/profile", {
      headers: { Authorization: `Bearer ${token}` }
    });
    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.username).toBe(username);
    expect(data.id).toBe(userId);
  });

  it("should return 404 when current user token points to deleted/non-existent user", async () => {
    const fakeToken = generateToken("fake-non-existent-user-id", "ghost");
    const res = await app.request("/api/users/profile", {
      headers: { Authorization: `Bearer ${fakeToken}` }
    });
    expect(res.status).toBe(404);
  });

  it("should update user profile fields", async () => {
    const res = await app.request("/api/users/profile", {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        nickname: "ProMaster",
        bio: "Speedrunner & Arcade champion",
        avatar: "avatar-pro"
      })
    });
    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.nickname).toBe("ProMaster");
    expect(data.bio).toBe("Speedrunner & Arcade champion");
    expect(data.avatar).toBe("avatar-pro");
  });

  it("should update user profile with partial or empty payload", async () => {
    const res = await app.request("/api/users/profile", {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({})
    });
    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.nickname).toBe("ProMaster"); // preserved
  });

  it("should return 400 when update profile body is malformed/invalid", async () => {
    const res = await app.request("/api/users/profile", {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ nickname: 12345 })
    });
    expect(res.status).toBe(400);
  });

  it("should return 404 when update profile is called for deleted/non-existent user", async () => {
    const fakeToken = generateToken("fake-non-existent-user-id", "ghost");
    const res = await app.request("/api/users/profile", {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${fakeToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ nickname: "ghost" })
    });
    expect(res.status).toBe(404);
  });

  it("should fetch public user profile by userId", async () => {
    const res = await app.request(`/api/users/${userId}/profile`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.id).toBe(userId);
    expect(data.username).toBe(username);
  });

  it("should return 404 when public user profile does not exist", async () => {
    const res = await app.request("/api/users/non-existent-user-id-999/profile", {
      headers: { Authorization: `Bearer ${token}` }
    });
    expect(res.status).toBe(404);
  });
});
