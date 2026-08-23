import { Context } from "hono";
import { ZodError } from "zod";

export function errorHandler(err: Error, c: Context) {
  if (err instanceof ZodError) {
    const firstError = err.errors[0].message;
    return c.json({ message: firstError }, 400);
  }

  const msg = err.message || "Internal Server Error";

  if (msg.includes("not found") || msg.includes("Not found")) {
    return c.json({ message: msg }, 404);
  }

  if (msg === "Unauthorized") {
    return c.json({ message: "Unauthorized" }, 401);
  }

  if (
    msg.includes("already exists") ||
    msg.includes("Invalid credentials") ||
    msg.includes("Tag length exceeds") ||
    msg.includes("Too many tags") ||
    msg.includes("required")
  ) {
    return c.json({ message: msg }, 400);
  }

  return c.json({ message: msg }, 500);
}
