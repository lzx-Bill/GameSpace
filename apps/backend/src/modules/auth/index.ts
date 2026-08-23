import { Hono } from "hono";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import { getDb } from "../../db/index.js";
import { generateToken } from "../../middleware/auth.js";

const authRouter = new Hono();

const registerSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters").max(50),
  password: z.string().min(6, "Password must be at least 6 characters")
});

const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required")
});

authRouter.post("/register", async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ message: parsed.error.errors[0]?.message || "Validation error" }, 400);
  }

  const { username, password } = parsed.data;
  const db = getDb();

  const existing = db.prepare("SELECT id FROM users WHERE username = ?").get(username);
  if (existing) {
    return c.json({ message: "Username already exists" }, 400);
  }

  const id = uuidv4();
  const passwordHash = bcrypt.hashSync(password, 10);
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO users (id, username, password_hash, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?)`
  ).run(id, username, passwordHash, now, now);

  const token = generateToken(id, username);
  return c.json({ token });
});

authRouter.post("/login", async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ message: parsed.error.errors[0]?.message || "Validation error" }, 400);
  }

  const { username, password } = parsed.data;
  const db = getDb();

  const user = db.prepare("SELECT * FROM users WHERE username = ?").get(username) as any;
  if (!user) {
    return c.json({ message: "Invalid credentials" }, 400);
  }

  const isMatch = bcrypt.compareSync(password, user.password_hash);
  if (!isMatch) {
    return c.json({ message: "Invalid credentials" }, 400);
  }

  const token = generateToken(user.id, user.username);
  return c.json({ token });
});

export { authRouter };
