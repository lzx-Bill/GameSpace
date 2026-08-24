# GameSpace AI Agent Guide (AGENTS.md)

Welcome to **GameSpace**, a modular, extensible open-source web arcade. This file provides AI Agents and human developers with essential instructions, architectural guidelines, and automation tools.

---

## 1. Quick Navigation & Commands

| Task | Command | Description |
| :--- | :--- | :--- |
| **System Diagnosis & Doctor** | `npm run doctor` | Run full lint, typecheck, build, test, and DB check |
| **Scaffold New Game** | `npm run game:new -- --id <id> --name "<name>"` | Auto-generate modular game template and register into registry |
| **Frontend Dev Server** | `npm run dev` | Start Vite dev server on `http://localhost:3091` |
| **Full Stack Start** | `powershell ./start-all.ps1` | Start Backend (13091) and Frontend (3091) |
| **Backend Test & 100% Coverage** | `npm --prefix apps/backend run test:coverage` | Run TypeScript Vitest suite & verify 100% coverage gates |

---

## 2. Project Architecture

```text
GameSpace/
├── .agents/                          # AI Agent Rules & Skills
│   ├── rules/game-architecture.md    # Architectural invariants & plugin specs
│   └── skills/game-creator/SKILL.md  # Step-by-step game implementation workflow
├── apps/
│   ├── frontend/                     # React 18 + TypeScript + Vite + Zustand + Tailwind
│   │   └── src/features/games/
│   │       ├── framework/            # GameContainer, types, useGameScoreSync
│   │       ├── registry.ts           # Central Game Manifest Registry & Dynamic Routes
│   │       └── [game-id]/            # Individual game plugin implementations
│   └── backend/                      # TypeScript + Hono + better-sqlite3 (Port: 13091)
│       └── src/
│           ├── db/                   # SQLite schema & DB connection
│           ├── middleware/           # JWT Auth & Error Handling
│           └── modules/              # auth, users, projects, games, snake
├── data/gamespace.db                 # Shared SQLite database file
└── scripts/
    ├── scaffold-game.mjs             # Game generator tool
    └── verify-project.mjs            # Agent Doctor Harness verification tool
```

---

## 3. Mandatory Agent Invariants (硬性要求)

1. **100% 测试覆盖率硬性要求 (100% Test Coverage Gate)**:
   - 后端所有 TypeScript 代码与模块必须保持 **100% 行覆盖率 (Line Coverage)**、**100% 函数/方法覆盖率 (Function Coverage)**、**100% 条件/分支覆盖率 (Branch Coverage)** 与 **100% 语句覆盖率 (Statement Coverage)**。
   - 任何新增模块、接口或修改逻辑必须同步补充全量单元测试，运行 `npm --prefix apps/backend run test:coverage` 验证通过。
2. **多端自适应与舞台居中铁律 (Responsive & Stage Invariants)**:
   - 电脑端采用 `max-w-7xl mx-auto justify-center` 协调居中，严禁简单使用 `max-w-[1920px] justify-between` 导致宽屏两侧空旷。
   - 所有网格/棋盘类游戏必须严格定义 `grid-cols-N grid-rows-N aspect-square`，子方块单元格必须添加 `aspect-square w-full h-full` 约束，严禁出现拉伸变形。
3. **双轨控制铁律 (Dual Control Standard)**:
   - 所有方向控制游戏必须同时原生支持 `WSAD`（不区分大小写）和 `ArrowUp / ArrowDown / ArrowLeft / ArrowRight` 方向键，移动端需挂载 `VirtualDPad` 或触控手势。
4. **Never edit `routes.tsx` manually for new games**: All game routes are dynamically generated from `apps/frontend/src/features/games/registry.ts`.
5. **Use `GameContainer`**: Do not write bespoke Headers, Pause modals, Particle backgrounds, or Game Over modals for new games. Use `GameContainer` from `features/games/framework`.
6. **Always Run `npm run doctor`**: Before completing your turn or committing changes, execute `npm run doctor` to ensure 100% clean builds and 100% test coverage across both frontend and backend.
7. **Database Conventions**: The project uses SQLite. Do not add MongoDB dependencies or external DB service requirements.
8. **UI 真实浏览器截图验收铁律 (Visual Acceptance & Screenshot Invariant)**:
   - 凡涉及 UI、页面排版、明暗主题 (Theme)、国际化 (i18n) 或多端适配的修改，**严禁仅凭 TypeScript 编译通过或后端单元测试通过作为交付依据**。
   - Agent 必须运行自动化截屏脚本（如 `node scripts/capture-all.mjs`），捕获所有受影响页面在各主题（Dark/Light）与各语言（zh-CN/en-US）下的真实渲染截图并调用 `view_file` 审视，确认无对比度失效、文字截断、色盘冲突或布局变形后方可交付。
9. **全链路前置深度分析铁律 (Deep Pre-Planning Invariant)**:
   - 制定 Plan 前必须执行“全链路运行时分析”：梳理动态数据流（如 Manifest 动态字段、Store 派生状态）、审计所有子组件/独立引擎（Canvas/Grid）的内部色盘与样式穿透，并列出完整的 `[页面] × [主题] × [语言] × [视口]` 测试矩阵，杜绝将复杂子系统当作黑盒处理。

