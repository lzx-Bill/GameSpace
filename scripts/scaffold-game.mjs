#!/usr/bin/env node
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

// 解析命令行参数
const args = process.argv.slice(2);
const getArg = (name, fallback) => {
  const idx = args.indexOf(`--${name}`);
  if (idx !== -1 && args[idx + 1]) return args[idx + 1];
  return fallback;
};

// 提取主要参数
let id = getArg("id");
let name = getArg("name");
let category = getArg("category", "益智");
let icon = getArg("icon", "🎮");
let difficulty = getArg("difficulty", "MEDIUM").toUpperCase();

if (!id) {
  // 支持位置参数 node scaffold-game.mjs <id> <name>
  if (args[0] && !args[0].startsWith("--")) id = args[0];
  if (args[1] && !args[1].startsWith("--")) name = args[1];
}

if (!id) {
  console.error("❌ 错误: 请指定游戏 ID。");
  console.log("用法示例: node scripts/scaffold-game.mjs --id 2048 --name \"2048\" --category \"益智\" --icon \"🔢\"");
  process.exit(1);
}

id = id.toLowerCase().trim().replace(/[^a-z0-9_-]/g, "");
if (!name) name = id.toUpperCase();

// 处理合法 JS 标识符 (若以数字开头则加 Game 前缀)
const startsWithDigit = /^[0-9]/.test(id);
const rawPascal = id
  .split(/[-_]/)
  .map(part => part.charAt(0).toUpperCase() + part.slice(1))
  .join("");

const pascalName = startsWithDigit ? `Game${rawPascal}` : rawPascal;
const camelName = startsWithDigit 
  ? `game${rawPascal}` 
  : pascalName.charAt(0).toLowerCase() + pascalName.slice(1);

const manifestVarName = `${camelName}Manifest`;

const targetDir = path.join(rootDir, "apps", "frontend", "src", "features", "games", id);

if (fs.existsSync(targetDir)) {
  console.error(`❌ 错误: 游戏目录 "${targetDir}" 已存在！`);
  process.exit(1);
}

console.log(`🚀 开始脚手架创建新游戏: ${name} (ID: ${id}) ...`);

fs.mkdirSync(path.join(targetDir, "components"), { recursive: true });
fs.mkdirSync(path.join(targetDir, "stores"), { recursive: true });

// 1. 生成 manifest.ts
const manifestContent = `import { lazy } from "react";
import { GameManifest } from "../framework/types";

export const ${manifestVarName}: GameManifest = {
  id: "${id}",
  name: "${name}",
  description: "${name} 经典玩法，挑战更高得分！",
  icon: "${icon}",
  category: "${category}",
  difficulty: "${difficulty}",
  isAvailable: true,
  controls: [
    { key: "W / ↑", label: "向上操作" },
    { key: "S / ↓", label: "向下操作" },
    { key: "A / ←", label: "向左操作" },
    { key: "D / →", label: "向右操作" },
    { key: "P", label: "暂停 / 继续" }
  ],
  component: lazy(() => import("./components/${pascalName}Game").then(m => ({ default: m.${pascalName}Game })))
};
`;
fs.writeFileSync(path.join(targetDir, "manifest.ts"), manifestContent, "utf-8");

// 2. 生成 stores/use<PascalName>Store.ts
const storeContent = `import { create } from "zustand";

export interface ${pascalName}State {
  score: number;
  highScore: number;
  isGameOver: boolean;
  isPaused: boolean;
  moves: number;
  startTime: number | null;
  
  startGame: () => void;
  togglePause: () => void;
  resetGame: () => void;
  addScore: (points: number) => void;
  setGameOver: () => void;
}

export const use${pascalName}Store = create<${pascalName}State>((set, get) => ({
  score: 0,
  highScore: 0,
  isGameOver: false,
  isPaused: false,
  moves: 0,
  startTime: null,

  startGame: () => {
    set({
      score: 0,
      isGameOver: false,
      isPaused: false,
      moves: 0,
      startTime: Date.now()
    });
  },

  togglePause: () => set(state => ({ isPaused: !state.isPaused })),

  resetGame: () => get().startGame(),

  addScore: (points: number) => {
    const { score, highScore } = get();
    const newScore = score + points;
    set({
      score: newScore,
      highScore: Math.max(highScore, newScore),
      moves: get().moves + 1
    });
  },

  setGameOver: () => set({ isGameOver: true })
}));
`;
fs.writeFileSync(path.join(targetDir, "stores", `use${pascalName}Store.ts`), storeContent, "utf-8");

// 3. 生成 components/<PascalName>Game.tsx (统一接入 GameContainer)
const gameComponentContent = `import React, { useEffect } from "react";
import { GameContainer, useGameScoreSync } from "../../framework";
import { ${manifestVarName} } from "../manifest";
import { use${pascalName}Store } from "../stores/use${pascalName}Store";

export const ${pascalName}Game: React.FC = () => {
  const {
    score,
    highScore,
    isGameOver,
    isPaused,
    moves,
    startTime,
    startGame,
    togglePause,
    resetGame,
    addScore,
    setGameOver
  } = use${pascalName}Store();

  const { syncScore, isSaving, lastSyncResult } = useGameScoreSync(${manifestVarName});

  useEffect(() => {
    startGame();
  }, []);

  // 监听游戏结束并自动同步成绩
  useEffect(() => {
    if (isGameOver) {
      const duration = startTime ? Math.floor((Date.now() - startTime) / 1000) : 0;
      syncScore({
        score,
        duration,
        extraData: { moves }
      }).catch(console.error);
    }
  }, [isGameOver]);

  return (
    <GameContainer
      manifest={${manifestVarName}}
      score={score}
      highScore={highScore}
      isGameOver={isGameOver}
      isPaused={isPaused}
      onPauseToggle={togglePause}
      onRestart={resetGame}
      syncResult={lastSyncResult}
      isSavingScore={isSaving}
      leftElements={
        <>
          <div className="text-[11px] font-black uppercase tracking-wider text-cyan-400 mb-2 flex items-center gap-1.5">
            <span>🎮</span> 模式与挑战
          </div>
          <div className="p-3 rounded-2xl bg-white/5 border border-white/5 text-xs text-white/70 space-y-1.5">
            <div className="font-bold text-white flex items-center gap-1">
              <span>💡</span> 游戏目标
            </div>
            <p className="text-[11px] text-white/50 leading-relaxed">
              在这个插槽中可以放置难度选择、关卡库、成就勋章或模式切换器。
            </p>
          </div>
        </>
      }
      statsElements={
        <>
          <div className="flex justify-between items-center text-xs py-1 border-b border-white/5">
            <span className="text-white/60">有效操作步数:</span>
            <span className="font-bold text-cyan-300 font-mono text-sm">{moves} 步</span>
          </div>
          <div className="flex justify-between items-center text-xs py-1">
            <span className="text-white/60">游戏状态:</span>
            <span className="font-bold text-emerald-400">运行中</span>
          </div>
        </>
      }
    >
      {/* 游戏核心画布或棋盘视图 (自适应居中) */}
      <div className="w-[330px] h-[330px] sm:w-[420px] sm:h-[420px] xl:w-[460px] xl:h-[460px] rounded-3xl border-2 border-cyan-500/40 bg-slate-900/90 shadow-[0_0_80px_rgba(6,182,212,0.25)] flex flex-col items-center justify-center p-6 text-center backdrop-blur-xl">
        <div className="text-6xl mb-4 animate-bounce">${icon}</div>
        <h3 className="text-2xl font-black text-white mb-2">${name} 核心舞台</h3>
        <p className="text-xs text-white/50 mb-6 max-w-xs leading-relaxed">
          3 栏全屏街机控制台架构已就绪。在此组件实现核心 Canvas / DOM 游戏渲染与物理时钟循环即可！
        </p>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => addScore(100)}
            disabled={isGameOver || isPaused}
            className="px-5 py-2.5 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-slate-950 font-black rounded-2xl text-xs transition shadow-lg active:scale-95"
          >
            +100 分 (模拟得分)
          </button>
          <button
            type="button"
            onClick={setGameOver}
            disabled={isGameOver}
            className="px-5 py-2.5 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-300 font-bold rounded-2xl text-xs transition active:scale-95"
          >
            模拟结算
          </button>
        </div>
      </div>
    </GameContainer>
  );
};
`;
fs.writeFileSync(path.join(targetDir, "components", `${pascalName}Game.tsx`), gameComponentContent, "utf-8");

// 4. 生成 index.ts
const indexContent = `export * from "./manifest";
export * from "./components/${pascalName}Game";
export * from "./stores/use${pascalName}Store";
`;
fs.writeFileSync(path.join(targetDir, "index.ts"), indexContent, "utf-8");

// 5. 自动注册到 registry.ts
const registryPath = path.join(rootDir, "apps", "frontend", "src", "features", "games", "registry.ts");
let registryContent = fs.readFileSync(registryPath, "utf-8");

if (!registryContent.includes(manifestVarName)) {
  // 插入 import
  const importStatement = `import { ${manifestVarName} } from "./${id}/manifest";\n`;
  registryContent = importStatement + registryContent;

  // 插入到 gamesRegistry 数组
  registryContent = registryContent.replace(
    /export const gamesRegistry: GameManifest\[\] = \[([\s\S]*?)\];/,
    (match, p1) => {
      const trimmed = p1.trim();
      const newItems = trimmed ? `${trimmed},\n  ${manifestVarName}` : `  ${manifestVarName}`;
      return `export const gamesRegistry: GameManifest[] = [\n  ${newItems}\n];`;
    }
  );

  fs.writeFileSync(registryPath, registryContent, "utf-8");
  console.log(`✓ 自动将 ${manifestVarName} 注册到 games/registry.ts`);
}

console.log(`\n🎉 游戏 [${name}] 脚手架已成功创建！`);
console.log(`📁 目录: apps/frontend/src/features/games/${id}/`);
console.log(`🌐 访问路由: http://localhost:3091/games/${id} (自动生效，无需手动改路由)`);
console.log(`🧪 运行体检命令: npm run doctor\n`);
