import { Context } from "hono";
import { ZodError } from "zod";

export function errorHandler(err: Error, c: Context) {
  console.error("Backend Error:", err);

  if (err instanceof ZodError) {
    const firstError = err.errors[0]?.message || "Validation error";
    return c.json({ message: firstError }, 400);
  }

  if (err.message.includes("not found") || err.message.includes("Not found")) {
    return c.json({ message: err.message }, 404);
  }

  if (err.message === "Unauthorized") {
    return c.json({ message: "Unauthorized" }, 401);
  }

  if (
    err.message.includes("already exists") ||
    err.message.includes("Invalid credentials") ||
    err.message.includes("Tag length exceeds") ||
    err.message.includes("Too many tags") ||
    err.message.includes("required")
  ) {
    return c.json({ message: err.message }, 400);
  }

  return c.json({ message: err.message || "Internal Server Error" }, 500);
}
