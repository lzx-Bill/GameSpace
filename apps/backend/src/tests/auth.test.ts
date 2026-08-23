import { describe, it, expect, beforeAll } from "vitest";
import { app } from "../app.js";
import { getDb } from "../db/index.js";

describe("Auth API", () => {
  beforeAll(() => {
    getDb();
  });

  const testUser = {
    username: `test_user_${Date.now()}`,
    password: "password123"
  };

  it("should reject register with invalid or missing fields", async () => {
    const res1 = await app.request("/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "ab", password: "123" })
    });
    expect(res1.status).toBe(400);

    const res2 = await app.request("/auth/register", {
      method: "POST"
    });
    expect(res2.status).toBe(400);
  });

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

  it("should reject login with missing or invalid fields", async () => {
    const res1 = await app.request("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "", password: "" })
    });
    expect(res1.status).toBe(400);

    const res2 = await app.request("/auth/login", {
      method: "POST"
    });
    expect(res2.status).toBe(400);
  });

  it("should reject login for non-existent user", async () => {
    const res = await app.request("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "non_existent_user_xyz", password: "password123" })
    });
    expect(res.status).toBe(400);
    const data = (await res.json()) as any;
    expect(data.message).toBe("Invalid credentials");
  });

  it("should fail login with wrong password", async () => {
    const res = await app.request("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: testUser.username, password: "wrongpassword" })
    });

    expect(res.status).toBe(400);
    const data = (await res.json()) as any;
    expect(data.message).toBe("Invalid credentials");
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
  });
});
