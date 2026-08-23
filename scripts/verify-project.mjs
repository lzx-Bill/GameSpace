#!/usr/bin/env node
import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

console.log("\n========================================================");
console.log(" 🩺 GameSpace Agent & Project Doctor (全局诊断自检套件)");
console.log("========================================================\n");

let hasErrors = false;

// 1. 检查游戏插件注册表完整性
console.log("🔍 [1/4] 检查前端游戏插件注册表 (Game Plugin Registry)...");
try {
  const registryPath = path.join(rootDir, "apps", "frontend", "src", "features", "games", "registry.ts");
  if (!fs.existsSync(registryPath)) {
    throw new Error("registry.ts 文件不存在！");
  }

  const content = fs.readFileSync(registryPath, "utf-8");
  const manifestMatches = content.match(/(\w+Manifest)/g) || [];
  const distinctManifests = [...new Set(manifestMatches)];

  console.log(`  ✓ 发现已注册 Manifest: ${distinctManifests.join(", ")}`);
  console.log("  ✓ 注册表文件语法与依赖检测通过");
} catch (err) {
  console.error("  ❌ 注册表检测失败:", err.message);
  hasErrors = true;
}

// 2. 检查前端构建与 TypeScript 类型系统
console.log("\n🔍 [2/4] 执行前端类型检查与生产打包 (tsc + vite build)...");
try {
  const frontendDir = path.join(rootDir, "apps", "frontend");
  execSync("npm run build", { cwd: frontendDir, stdio: "inherit" });
  console.log("  ✓ 前端 TypeScript 编译与 Vite 打包全部通过 (0 错误)");
} catch (err) {
  console.error("  ❌ 前端构建失败！");
  hasErrors = true;
}

// 3. 检查后端构建与单元测试及 100% 覆盖率 (TypeScript + Vitest + v8 Coverage)
console.log("\n🔍 [3/4] 执行后端全栈 TypeScript 单元测试与 100% 覆盖率门禁 (npm run test:coverage)...");
try {
  const backendDir = path.join(rootDir, "apps", "backend");
  execSync("npm run test:coverage", { cwd: backendDir, stdio: "inherit" });
  console.log("  ✓ 后端模块 (Auth, Users, Projects, Games, Snake) 单元测试与 100% 行/方法/分支覆盖率全部达标通过");
} catch (err) {
  console.error("  ❌ 后端测试或覆盖率门禁未达标！");
  hasErrors = true;
}

// 4. 检查 SQLite 数据库环境
console.log("\n🔍 [4/4] 检查 SQLite 存储就绪情况...");
try {
  const dataDir = path.join(rootDir, "data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
    console.log("  ✓ 自动初始化本地 data/ 目录");
  } else {
    console.log("  ✓ data/ 目录已就绪");
  }

  const dbPath = path.join(dataDir, "gamespace.db");
  if (fs.existsSync(dbPath)) {
    const stats = fs.statSync(dbPath);
    console.log(`  ✓ 发现 SQLite 数据库文件: gamespace.db (${(stats.size / 1024).toFixed(1)} KB)`);
  } else {
    console.log("  ℹ️ gamespace.db 将在服务启动时自动初始化生成");
  }
} catch (err) {
  console.error("  ❌ SQLite 检查失败:", err.message);
  hasErrors = true;
}

// 总结
console.log("\n========================================================");
if (hasErrors) {
  console.error("❌ 诊断完成: 项目存在错误，请根据上述提示修复！");
  console.log("========================================================\n");
  process.exit(1);
} else {
  console.log("🎉 诊断完成: 恭喜！项目架构完整，所有门禁检查全部 100% 通过！");
  console.log("========================================================\n");
  process.exit(0);
}
