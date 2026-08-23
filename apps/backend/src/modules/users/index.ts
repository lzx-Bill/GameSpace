import { Hono } from "hono";
import { z } from "zod";
import { getDb } from "../../db/index.js";
import { authMiddleware, getCurrentUserId } from "../../middleware/auth.js";

const usersRouter = new Hono();

usersRouter.use("/*", authMiddleware);

function formatUserProfile(user: any) {
  return {
    id: user.id,
    username: user.username,
    nickname: user.nickname || null,
    bio: user.bio || null,
    avatar: user.avatar || null,
    createdAt: user.created_at,
    updatedAt: user.updated_at
  };
}

// GET /api/users/profile
usersRouter.get("/profile", (c) => {
  const userId = getCurrentUserId(c);
  const db = getDb();
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId) as any;
  if (!user) {
    return c.json({ message: "User not found" }, 404);
  }
  return c.json(formatUserProfile(user));
});

const updateProfileSchema = z.object({
  nickname: z.string().nullable().optional(),
  bio: z.string().nullable().optional(),
  avatar: z.string().nullable().optional()
});

// PUT /api/users/profile
usersRouter.put("/profile", async (c) => {
  const userId = getCurrentUserId(c);
  const body = await c.req.json().catch(() => ({}));
  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ message: parsed.error.errors[0]?.message || "Validation error" }, 400);
  }

  const db = getDb();
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId) as any;
  if (!user) {
    return c.json({ message: "User not found" }, 404);
  }

  const now = new Date().toISOString();
  const nickname = parsed.data.nickname !== undefined ? parsed.data.nickname : user.nickname;
  const bio = parsed.data.bio !== undefined ? parsed.data.bio : user.bio;
  const avatar = parsed.data.avatar !== undefined ? parsed.data.avatar : user.avatar;

  db.prepare(
    `UPDATE users
     SET nickname = ?, bio = ?, avatar = ?, updated_at = ?
     WHERE id = ?`
  ).run(nickname, bio, avatar, now, userId);

  const updatedUser = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
  return c.json(formatUserProfile(updatedUser));
});

// GET /api/users/:userId/profile
usersRouter.get("/:userId/profile", (c) => {
  const targetUserId = c.req.param("userId");
  const db = getDb();
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(targetUserId) as any;
  if (!user) {
    return c.json({ message: "User not found" }, 404);
  }
  return c.json(formatUserProfile(user));
});

export { usersRouter };
