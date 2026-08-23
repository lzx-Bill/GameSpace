import path from "path";
import { describe, it, expect } from "vitest";
import { resolveJwtSecret, resolveSqliteDbPath, config, projectRoot } from "../config/index.js";

describe("Config Module", () => {
  it("should resolve base64 JWT secret when valid", () => {
    const base64Secret = Buffer.from("a_very_long_secret_key_for_testing_123456").toString("base64");
    const resolved = resolveJwtSecret(base64Secret);
    expect(Buffer.isBuffer(resolved)).toBe(true);
  });

  it("should return string secret when not base64 or too short", () => {
    const shortSecret = "short-secret";
    const resolved = resolveJwtSecret(shortSecret);
    expect(typeof resolved).toBe("string");
    expect(resolved).toBe("short-secret");
  });

  it("should use default secret when undefined", () => {
    const resolved = resolveJwtSecret(undefined);
    expect(typeof resolved === "string" || Buffer.isBuffer(resolved)).toBe(true);
  });

  it("should resolve default sqlite db path when customPath is empty", () => {
    const dbPath = resolveSqliteDbPath(undefined, "/test-root");
    expect(dbPath).toBe(path.resolve("/test-root", "data", "gamespace.db"));
  });

  it("should resolve relative sqlite db path", () => {
    const dbPath = resolveSqliteDbPath("data/custom.db", "/test-root");
    expect(dbPath).toBe(path.resolve("/test-root", "data/custom.db"));
  });

  it("should resolve absolute sqlite db path", () => {
    const abs = path.resolve("/absolute/path/db.sqlite");
    const dbPath = resolveSqliteDbPath(abs, "/test-root");
    expect(dbPath).toBe(abs);
  });

  it("should have valid exported config object", () => {
    expect(config.port).toBeGreaterThan(0);
    expect(config.jwtExpiresMinutes).toBeGreaterThan(0);
    expect(config.sqliteDbPath).toBeDefined();
    expect(projectRoot).toBeDefined();
  });
});
