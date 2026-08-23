import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const projectRoot = path.resolve(__dirname, "../../..");

// 加载根目录下的 .env
dotenv.config({ path: path.resolve(projectRoot, ".env") });

export function resolveJwtSecret(secretInput?: string): Buffer | string {
  const secret = secretInput || "default_jwt_secret_for_gamespace_platform_32_bytes";
  if (/^[A-Za-z0-9+/=]+$/.test(secret) && secret.length >= 32) {
    const buf = Buffer.from(secret, "base64");
    if (buf.length >= 16) {
      return buf;
    }
  }
  return secret;
}

export function resolveSqliteDbPath(customPath?: string, root = projectRoot): string {
  if (!customPath) {
    return path.resolve(root, "data", "gamespace.db");
  }
  return path.isAbsolute(customPath) ? customPath : path.resolve(root, customPath);
}

export const config = {
  port: parseInt(process.env.PORT || "13091", 10),
  jwtSecret: resolveJwtSecret(process.env.JWT_SECRET),
  jwtExpiresMinutes: parseInt(process.env.JWT_EXPIRES_MINUTES || "120", 10),
  sqliteDbPath: resolveSqliteDbPath(process.env.SQLITE_DB_PATH),
  projectRoot
};
