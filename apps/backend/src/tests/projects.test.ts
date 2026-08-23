import { describe, it, expect, beforeAll } from "vitest";
import { app } from "../app.js";
import { getDb } from "../db/index.js";

describe("Projects API", () => {
  let token = "";
  let createdProjectId = "";

  beforeAll(async () => {
    getDb();
    const user = { username: `proj_user_${Date.now()}`, password: "password123" };
    const res = await app.request("/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(user)
    });
    const data = (await res.json()) as any;
    token = data.token;
  });

  it("should create a project with tags", async () => {
    const res = await app.request("/api/projects", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: "Tetris Arcade Remake",
        description: "Rebuilding Tetris in React and Canvas",
        status: "IN_PROGRESS",
        coverId: "cover-1",
        tags: ["Game", "React", "TypeScript"],
        dueDate: "2026-12-31"
      })
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.id).toBeDefined();
    expect(data.name).toBe("Tetris Arcade Remake");
    expect(data.tags).toEqual(["game", "react", "typescript"]);
    createdProjectId = data.id;
  });

  it("should list projects with filter", async () => {
    const res = await app.request("/api/projects?status=IN_PROGRESS&tag=react", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` }
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as any[];
    expect(data.length).toBeGreaterThanOrEqual(1);
    expect(data[0].id).toBe(createdProjectId);
  });

  it("should fetch project stats", async () => {
    const res = await app.request("/api/projects/stats", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` }
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.total).toBeGreaterThanOrEqual(1);
    expect(data.inProgress).toBeGreaterThanOrEqual(1);
  });

  it("should update project", async () => {
    const res = await app.request(`/api/projects/${createdProjectId}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: "Tetris Arcade Remake (Done)",
        description: "Finished successfully",
        status: "COMPLETED",
        coverId: "cover-1",
        tags: ["game", "arcade"],
        dueDate: "2026-12-31"
      })
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.status).toBe("COMPLETED");
    expect(data.name).toBe("Tetris Arcade Remake (Done)");
  });

  it("should delete project", async () => {
    const res = await app.request(`/api/projects/${createdProjectId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` }
    });

    expect(res.status).toBe(204);

    const checkRes = await app.request(`/api/projects/${createdProjectId}`, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` }
    });
    expect(checkRes.status).toBe(404);
  });

  it("should reject project creation when tag length exceeds limit", async () => {
    const res = await app.request("/api/projects", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: "Invalid Tags Project",
        status: "PLANNING",
        tags: ["this_tag_is_way_too_long_and_exceeds_twenty_characters"]
      })
    });

    expect(res.status).toBe(400);
    const data = (await res.json()) as any;
    expect(data.message).toContain("Tag length exceeds");
  });

  it("should reject unauthenticated request", async () => {
    const res = await app.request("/api/projects", {
      method: "GET"
    });
    expect(res.status).toBe(401);
  });
});
