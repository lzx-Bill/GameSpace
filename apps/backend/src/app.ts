import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { authRouter } from "./modules/auth/index.js";
import { usersRouter } from "./modules/users/index.js";
import { projectsRouter } from "./modules/projects/index.js";
import { gamesRouter } from "./modules/games/index.js";
import { snakeRouter } from "./modules/snake/index.js";
import { errorHandler } from "./middleware/error.js";

const app = new Hono();

// 日志与跨域中间件
app.use("*", logger());
app.use(
  "*",
  cors({
    origin: "*",
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"]
  })
);

// 健康检查
app.get("/health", (c) => c.json({ status: "UP" }));
app.get("/actuator/health", (c) => c.json({ status: "UP" }));

// 业务路由挂载
app.route("/auth", authRouter);
app.route("/api/users", usersRouter);
app.route("/api/projects", projectsRouter);
app.route("/api/games/snake", snakeRouter);
app.route("/api/games", gamesRouter);

// 全局异常捕获
app.onError(errorHandler);

export { app };
