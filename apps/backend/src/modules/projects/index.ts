import { Hono } from "hono";
import { z } from "zod";
import { v4 as uuidv4 } from "uuid";
import { getDb } from "../../db/index.js";
import { authMiddleware, getCurrentUserId } from "../../middleware/auth.js";

const projectsRouter = new Hono();

projectsRouter.use("/*", authMiddleware);

const MAX_TAGS = 10;
const MAX_TAG_LENGTH = 20;

function normalizeTags(tags?: string[]): string[] {
  if (!tags || !Array.isArray(tags)) {
    return [];
  }
  const cleaned: string[] = [];
  for (const tag of tags) {
    if (typeof tag !== "string") continue;
    const val = tag.trim();
    if (!val) continue;
    if (val.length > MAX_TAG_LENGTH) {
      throw new Error(`Tag length exceeds ${MAX_TAG_LENGTH}`);
    }
    const normalized = val.toLowerCase();
    if (!cleaned.includes(normalized)) {
      cleaned.push(normalized);
    }
  }
  if (cleaned.length > MAX_TAGS) {
    throw new Error(`Too many tags (max ${MAX_TAGS})`);
  }
  return cleaned;
}

function getProjectTags(db: any, projectId: string): string[] {
  const rows = db.prepare("SELECT tag FROM project_tags WHERE project_id = ?").all(projectId) as { tag: string }[];
  return rows.map((r) => r.tag);
}

function formatProject(db: any, project: any) {
  return {
    id: project.id,
    name: project.name,
    description: project.description || null,
    status: project.status,
    coverId: project.cover_id || "",
    tags: getProjectTags(db, project.id),
    dueDate: project.due_date || null,
    createdAt: project.created_at,
    updatedAt: project.updated_at
  };
}

function formatProjectsBatch(db: any, projects: any[]) {
  if (projects.length === 0) return [];
  const projectIds = projects.map((p) => p.id);
  const placeholders = projectIds.map(() => "?").join(",");
  const tagRows = db
    .prepare(`SELECT project_id, tag FROM project_tags WHERE project_id IN (${placeholders})`)
    .all(...projectIds) as { project_id: string; tag: string }[];

  const tagMap = new Map<string, string[]>();
  for (const r of tagRows) {
    const list = tagMap.get(r.project_id) || [];
    list.push(r.tag);
    tagMap.set(r.project_id, list);
  }

  return projects.map((p) => ({
    id: p.id,
    name: p.name,
    description: p.description || null,
    status: p.status,
    coverId: p.cover_id || "",
    tags: tagMap.get(p.id) || [],
    dueDate: p.due_date || null,
    createdAt: p.created_at,
    updatedAt: p.updated_at
  }));
}

const projectRequestSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().max(2000).optional().nullable(),
  status: z.enum(["PLANNING", "IN_PROGRESS", "COMPLETED"]),
  coverId: z.string().optional().default(""),
  tags: z.array(z.string()).optional().default([]),
  dueDate: z.string().optional().nullable()
});

// GET /api/projects
projectsRouter.get("/", (c) => {
  const ownerId = getCurrentUserId(c);
  const status = c.req.query("status");
  const tag = c.req.query("tag")?.toLowerCase();

  const db = getDb();
  let query = "SELECT * FROM projects WHERE owner_id = ?";
  const params: any[] = [ownerId];

  if (status) {
    query += " AND status = ?";
    params.push(status);
  }

  if (tag) {
    query += " AND id IN (SELECT project_id FROM project_tags WHERE tag = ?)";
    params.push(tag);
  }

  query += " ORDER BY updated_at DESC";

  const rows = db.prepare(query).all(...params) as any[];
  return c.json(formatProjectsBatch(db, rows));
});

// GET /api/projects/stats
projectsRouter.get("/stats", (c) => {
  const ownerId = getCurrentUserId(c);
  const db = getDb();

  const rows = db.prepare("SELECT status FROM projects WHERE owner_id = ?").all(ownerId) as { status: string }[];
  const total = rows.length;
  const planning = rows.filter((r) => r.status === "PLANNING").length;
  const inProgress = rows.filter((r) => r.status === "IN_PROGRESS").length;
  const completed = rows.filter((r) => r.status === "COMPLETED").length;

  return c.json({ total, planning, inProgress, completed });
});

// GET /api/projects/:id
projectsRouter.get("/:id", (c) => {
  const ownerId = getCurrentUserId(c);
  const id = c.req.param("id");
  const db = getDb();

  const project = db.prepare("SELECT * FROM projects WHERE id = ? AND owner_id = ?").get(id, ownerId) as any;
  if (!project) {
    return c.json({ message: "Project not found" }, 404);
  }

  return c.json(formatProject(db, project));
});

// POST /api/projects
projectsRouter.post("/", async (c) => {
  const ownerId = getCurrentUserId(c);
  const body = await c.req.json().catch(() => ({}));
  const parsed = projectRequestSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ message: parsed.error.errors[0]?.message || "Validation error" }, 400);
  }

  const { name, description, status, coverId, tags, dueDate } = parsed.data;
  let normalizedTags: string[] = [];
  try {
    normalizedTags = normalizeTags(tags);
  } catch (err: any) {
    return c.json({ message: err.message }, 400);
  }

  const db = getDb();
  const id = uuidv4();
  const now = new Date().toISOString();

  const createTx = db.transaction(() => {
    db.prepare(
      `INSERT INTO projects (id, owner_id, name, description, status, cover_id, due_date, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(id, ownerId, name.trim(), description || null, status, coverId.trim(), dueDate || null, now, now);

    const insertTag = db.prepare("INSERT INTO project_tags (project_id, tag) VALUES (?, ?)");
    for (const t of normalizedTags) {
      insertTag.run(id, t);
    }
  });

  createTx();

  const project = db.prepare("SELECT * FROM projects WHERE id = ?").get(id);
  return c.json(formatProject(db, project));
});

// PUT /api/projects/:id
projectsRouter.put("/:id", async (c) => {
  const ownerId = getCurrentUserId(c);
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => ({}));
  const parsed = projectRequestSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ message: parsed.error.errors[0]?.message || "Validation error" }, 400);
  }

  const db = getDb();
  const existing = db.prepare("SELECT * FROM projects WHERE id = ? AND owner_id = ?").get(id, ownerId);
  if (!existing) {
    return c.json({ message: "Project not found" }, 404);
  }

  const { name, description, status, coverId, tags, dueDate } = parsed.data;
  let normalizedTags: string[] = [];
  try {
    normalizedTags = normalizeTags(tags);
  } catch (err: any) {
    return c.json({ message: err.message }, 400);
  }

  const now = new Date().toISOString();

  const updateTx = db.transaction(() => {
    db.prepare(
      `UPDATE projects
       SET name = ?, description = ?, status = ?, cover_id = ?, due_date = ?, updated_at = ?
       WHERE id = ? AND owner_id = ?`
    ).run(name.trim(), description || null, status, coverId.trim(), dueDate || null, now, id, ownerId);

    db.prepare("DELETE FROM project_tags WHERE project_id = ?").run(id);
    const insertTag = db.prepare("INSERT INTO project_tags (project_id, tag) VALUES (?, ?)");
    for (const t of normalizedTags) {
      insertTag.run(id, t);
    }
  });

  updateTx();

  const project = db.prepare("SELECT * FROM projects WHERE id = ?").get(id);
  return c.json(formatProject(db, project));
});

// DELETE /api/projects/:id
projectsRouter.delete("/:id", (c) => {
  const ownerId = getCurrentUserId(c);
  const id = c.req.param("id");
  const db = getDb();

  const existing = db.prepare("SELECT * FROM projects WHERE id = ? AND owner_id = ?").get(id, ownerId);
  if (!existing) {
    return c.json({ message: "Project not found" }, 404);
  }

  db.prepare("DELETE FROM projects WHERE id = ?").run(id);
  return c.body(null, 204);
});

export { projectsRouter };
