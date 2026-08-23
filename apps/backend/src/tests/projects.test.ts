import { describe, it, expect, beforeAll } from "vitest";
import { app } from "../app.js";
import { getDb } from "../db/index.js";
import { normalizeTags } from "../modules/projects/index.js";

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

  it("should return empty list when user has 0 projects", async () => {
    const freshUser = { username: `fresh_proj_${Date.now()}`, password: "password123" };
    const res = await app.request("/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(freshUser)
    });
    const freshToken = ((await res.json()) as any).token;

    const listRes = await app.request("/api/projects", {
      headers: { Authorization: `Bearer ${freshToken}` }
    });
    expect(listRes.status).toBe(200);
    const list = await listRes.json();
    expect(list).toEqual([]);
  });

  it("should normalize tags and filter out non-strings and empty entries", () => {
    expect(normalizeTags(undefined as any)).toEqual([]);
    expect(normalizeTags([123 as any, null as any, "  tagA  ", "taga", ""])).toEqual(["taga"]);
  });

  it("should create a project with tags, dueDate and description", async () => {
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

  it("should create a project with minimal payload and normalized duplicate tags", async () => {
    const res = await app.request("/api/projects", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: "Minimal Project",
        status: "PLANNING",
        tags: ["  react  ", "REACT", "   ", "game"]
      })
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.name).toBe("Minimal Project");
    expect(data.tags).toEqual(["react", "game"]);
  });

  it("should list projects with status and tag filter", async () => {
    const res = await app.request("/api/projects?status=IN_PROGRESS&tag=react", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` }
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as any[];
    expect(data.length).toBeGreaterThanOrEqual(1);
    expect(data[0].id).toBe(createdProjectId);
  });

  it("should list all projects with empty filters", async () => {
    const res = await app.request("/api/projects", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` }
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as any[];
    expect(data.length).toBeGreaterThanOrEqual(2);
  });

  it("should fetch project by ID", async () => {
    const res = await app.request(`/api/projects/${createdProjectId}`, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` }
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.id).toBe(createdProjectId);
    expect(data.name).toBe("Tetris Arcade Remake");
  });

  it("should return 404 when fetching non-existent project", async () => {
    const res = await app.request("/api/projects/non-existent-proj-id-999", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` }
    });
    expect(res.status).toBe(404);
  });

  it("should fetch project stats", async () => {
    const res = await app.request("/api/projects/stats", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` }
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.total).toBeGreaterThanOrEqual(2);
    expect(data.inProgress).toBeGreaterThanOrEqual(1);
  });

  it("should update project details and tags", async () => {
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

    // 再次更新为无 dueDate 和 description
    const resNoDue = await app.request(`/api/projects/${createdProjectId}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: "Tetris Arcade Remake (No Due)",
        status: "COMPLETED"
      })
    });
    expect(resNoDue.status).toBe(200);
    const dataNoDue = (await resNoDue.json()) as any;
    expect(dataNoDue.dueDate).toBeNull();
    expect(dataNoDue.description).toBeNull();
  });

  it("should reject project update with invalid body or tag error", async () => {
    const res1 = await app.request(`/api/projects/${createdProjectId}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: "",
        status: "COMPLETED"
      })
    });
    expect(res1.status).toBe(400);

    const res2 = await app.request(`/api/projects/${createdProjectId}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: "Valid Name",
        status: "COMPLETED",
        tags: ["this_tag_is_way_too_long_and_exceeds_twenty_characters"]
      })
    });
    expect(res2.status).toBe(400);
  });

  it("should return 404 when updating non-existent project", async () => {
    const res = await app.request("/api/projects/non-existent-proj-id-999", {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: "Ghost Project",
        status: "PLANNING"
      })
    });
    expect(res.status).toBe(404);
  });

  it("should delete project and return 204", async () => {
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

  it("should return 404 when deleting non-existent project", async () => {
    const res = await app.request("/api/projects/non-existent-proj-id-999", {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` }
    });
    expect(res.status).toBe(404);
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

  it("should reject project creation when tags count exceeds max limit (10)", async () => {
    const res = await app.request("/api/projects", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: "Too Many Tags Project",
        status: "PLANNING",
        tags: ["t1", "t2", "t3", "t4", "t5", "t6", "t7", "t8", "t9", "t10", "t11"]
      })
    });

    expect(res.status).toBe(400);
    const data = (await res.json()) as any;
    expect(data.message).toContain("Too many tags");
  });

  it("should reject project creation with empty name or missing body", async () => {
    const res = await app.request("/api/projects", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: "",
        status: "PLANNING"
      })
    });
    expect(res.status).toBe(400);
  });

  it("should reject unauthenticated request", async () => {
    const res = await app.request("/api/projects", {
      method: "GET"
    });
    expect(res.status).toBe(401);
  });
});
