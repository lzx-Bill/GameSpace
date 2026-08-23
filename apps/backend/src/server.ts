import { serve } from "@hono/node-server";
import { app } from "./app.js";
import { config } from "./config/index.js";
import { getDb } from "./db/index.js";

// 启动前初始化数据库
getDb();

console.log(`🚀 GameSpace TypeScript Backend starting on port ${config.port}...`);
console.log(`📁 SQLite DB Path: ${config.sqliteDbPath}`);

serve(
  {
    fetch: app.fetch,
    port: config.port
  },
  (info) => {
    console.log(`✅ Server is running on http://localhost:${info.port}`);
  }
);
