import { Context, Next } from "hono";
import jwt from "jsonwebtoken";
import { config } from "../config/index.js";

export interface JwtPayload {
  sub: string;
  username: string;
  iat?: number;
  exp?: number;
}

export async function authMiddleware(c: Context, next: Next) {
  const authHeader = c.req.header("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return c.json({ message: "Full authentication is required to access this resource" }, 401);
  }

  const token = authHeader.substring(7);
  try {
    const decoded = jwt.verify(token, config.jwtSecret) as JwtPayload;
    c.set("userId", decoded.sub);
    c.set("username", decoded.username);
    await next();
  } catch (err: any) {
    return c.json({ message: "Invalid or expired token" }, 401);
  }
}

export function getCurrentUserId(c: Context): string {
  const userId = c.get("userId");
  if (!userId) {
    throw new Error("Unauthorized");
  }
  return userId;
}

export function generateToken(userId: string, username: string): string {
  const now = Math.floor(Date.now() / 1000);
  const exp = now + config.jwtExpiresMinutes * 60;
  return jwt.sign(
    {
      sub: userId,
      username,
      iat: now,
      exp
    },
    config.jwtSecret
  );
}
