import fs from "fs";
import path from "path";
import { describe, it, expect, afterAll } from "vitest";
import { getDb, closeDb } from "../db/index.js";
import { projectRoot } from "../config/index.js";

describe("Database Module", () => {
  const tempDbPath = path.resolve(projectRoot, "data", `test_temp_${Date.now()}.db`);

  afterAll(() => {
    closeDb();
    if (fs.existsSync(tempDbPath)) {
      try {
        fs.unlinkSync(tempDbPath);
      } catch {}
    }
  });

  it("should return existing db singleton on repeated getDb() calls", () => {
    const db1 = getDb();
    const db2 = getDb();
    expect(db1).toBe(db2);
  });

  it("should initialize database with custom path and create directory if missing", () => {
    const customDir = path.resolve(projectRoot, "data", "test_custom_dir");
    const customDbPath = path.resolve(customDir, "custom.db");

    const customDb = getDb(customDbPath);
    expect(customDb).toBeDefined();
    expect(fs.existsSync(customDbPath)).toBe(true);

    customDb.close();
    try {
      fs.unlinkSync(customDbPath);
      fs.rmdirSync(customDir);
    } catch {}
  });

  it("should close db instance when closeDb is called", () => {
    closeDb();
    closeDb(); // repeated call when already null
    const db = getDb();
    expect(db).toBeDefined();
  });
});
