import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "../../..");

// 加载根目录下的 .env
dotenv.config({ path: path.resolve(projectRoot, ".env") });

const rawSecret = process.env.JWT_SECRET || "default_jwt_secret_for_gamespace_platform_32_bytes";
let jwtSecret: Buffer | string = rawSecret;

try {
  // 如果是 Base64 编码，则解码为 Buffer 以保持与 Java 兼容
  if (/^[A-Za-z0-9+/=]+$/.test(rawSecret) && rawSecret.length >= 32) {
    const buf = Buffer.from(rawSecret, "base64");
    if (buf.length >= 16) {
      jwtSecret = buf;
    }
  }
} catch {
  jwtSecret = rawSecret;
}

const defaultDbPath = path.resolve(projectRoot, "data", "gamespace.db");
const sqliteDbPath = process.env.SQLITE_DB_PATH
  ? (path.isAbsolute(process.env.SQLITE_DB_PATH)
      ? process.env.SQLITE_DB_PATH
      : path.resolve(projectRoot, process.env.SQLITE_DB_PATH))
  : defaultDbPath;

export const config = {
  port: parseInt(process.env.PORT || "13091", 10),
  jwtSecret,
  jwtExpiresMinutes: parseInt(process.env.JWT_EXPIRES_MINUTES || "120", 10),
  sqliteDbPath,
  projectRoot
};
