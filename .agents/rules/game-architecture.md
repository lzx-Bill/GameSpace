# GameSpace 游戏架构与插件化开发规范 (Game Architecture Rules)

本文档面向所有参与 GameSpace 开发的工程师与 AI Agent，规定了游戏接入、模块解耦与数据管理的标准规范。

---

## 1. 核心架构设计

项目采用 **Plugin-Registry 插件化游戏架构**：

```
apps/frontend/src/features/games/
├── framework/                 # 统一游戏宿主与插件协议
│   ├── types.ts               # GameManifest, GameComponentProps, GameControlGuide
│   ├── GameContainer.tsx      # 统一游戏外壳 (粒子背景/Header/HUD/暂停遮罩/结算弹窗)
│   └── useGameScoreSync.ts    # 战绩云端同步 Hook
├── registry.ts                # 全局游戏注册表 (大厅与动态路由单一数据源)
├── snake/                     # 贪吃蛇游戏插件实现
├── tetris/                    # 俄罗斯方块游戏插件实现
└── [your-game-id]/            # 新增的游戏插件模块
    ├── manifest.ts            # 插件元数据与配置
    ├── components/            # 游戏视图组件
    ├── stores/                # 游戏状态管理 (Zustand)
    └── index.ts               # 模块导出入口
```

---

## 2. 插件契约规范 (`GameManifest`)

每一个新增游戏必须包含一个符合 `GameManifest` 协议的 `manifest.ts`：

```typescript
import { lazy } from "react";
import { GameManifest } from "../framework/types";

export const myGameManifest: GameManifest = {
  id: "my-game",                       // 唯一小写标识
  name: "我的游戏",                     // 界面展示名称
  description: "简明扼要的玩法介绍",
  icon: "🎮",                         // 对应 Emoji 图标
  category: "益智",                    // 游戏分类: '街机' | '益智' | '动作' 等
  difficulty: "MEDIUM",               // 推荐难度: 'EASY' | 'MEDIUM' | 'HARD'
  isAvailable: true,                  // 是否上线
  controls: [                         // 控制说明 (显示在操作指南中)
    { key: "W / ↑", label: "向上操作" },
    { key: "P", label: "暂停 / 继续" }
  ],
  component: lazy(() => import("./components/MyGameComponent").then(m => ({ default: m.MyGameComponent })))
};
```

---

## 3. 游戏宿主容器规范 (`GameContainer`)

游戏核心视图应直接嵌入 `GameContainer`：
- **无需手动编写**：返回按钮、顶部导航、粒子背景、ESC/P 暂停遮罩、Game Over 弹窗、未登录游客提示等。
- **只需专注实现**：
  1. 游戏棋盘/Canvas 的物理渲染与按键监听；
  2. 游戏状态（分数、是否结束、是否暂停）；
  3. 当 `isGameOver` 触发时，调用 `useGameScoreSync` 提交最终得分与用时。

---

## 4. 界面自适应与视觉设计规范 (Multi-device & Visual Rules)

1. **PC 桌面端 3 栏协调居中**：
   - `GameContainer` 必须使用 `max-w-7xl mx-auto justify-center items-center gap-6 xl:gap-10`，将左侧战略看板、中央主舞台与右侧遥测牌协调聚合，**严禁使用 `max-w-[1920px] justify-between`** 导致宽屏两侧出现巨大死黑空隙。
2. **棋盘与单元格严格对称 (Grid Invariant)**：
   - 所有的 Grid 棋盘（如 2048、数独）必须显式声明 `grid-cols-N grid-rows-N aspect-square`；
   - 内部每个单元格方块必须强制设置 `aspect-square w-full h-full`，无论空置与否，严禁出现因内容不同导致的垂直或水平拉伸变形。
3. **双轨按键控制 (Dual Controls)**：
   - 所有方向控制游戏必须同时支持 `ArrowUp / ArrowDown / ArrowLeft / ArrowRight` 与 `W / A / S / D`（必须使用 `e.key.toLowerCase()` 实现大小写不敏感兼容）。
4. **移动端触控与虚拟操纵盘**：
   - 手机端小屏（`< 768px`）必须集成 `framework/components/VirtualDPad` 或原生滑动/轻触手势，并配置 `touch-action: manipulation` 与 `user-select: none` 防误触。

---

## 5. 后端战绩数据管理与 SPI

- **通用游戏**：直接调用通用的 `POST /api/games/records`（通过 `useGameScoreSync` 自动处理）。
  - 基础字段：`gameType`, `score`, `duration`, `extraData`。
  - 0 行后端代码即可直接支持排行榜与个人战绩档案！
- **复杂游戏**：若需专属详情（如录像回放、蛇身详情表），在 `apps/backend/src/modules/<gameName>/` 实现专用服务，并在 `manifest.ts` 中配置 `customScoreSaver`。

---

## 6. Agent 工作流与脚手架命令

- 快速脚手架新游戏：
  ```bash
  npm run game:new -- --id flappy-bird --name "笨鸟先飞" --category "街机"
  ```
- 修改与验证门禁：
  ```bash
  npm run doctor
  ```
  在修改任何代码后，必须执行 `npm run doctor` 确保类型检查、前后端构建及全栈单元测试（含 100% 行/方法/条件覆盖率）全部为绿灯通过。

---

## 7. 国际化 (i18n) 与明暗双色主题 (Dual Theme) 规范

1. **动态 Manifest 本地化引擎 (`getLocalizedManifest`)**：
   - 所有在视图层使用游戏 `manifest`（名称、描述、分类、按键操作指南）的地方，**严禁直接读取原始静态 `manifest`**；
   - 必须通过 `const { getLocalizedManifest } = useTranslation(); const localizedManifest = getLocalizedManifest(manifest);` 进行动态解构，确保 `controls`、`category`、`description` 均自动适配当前语言。
2. **独立棋盘/网格双主题语义化与色盘约束**：
   - 严禁在游戏内部棋盘/单元格中硬编码纯暗色背景（如 `bg-slate-900` 或 `#0f172a`）；
   - 必须显式声明明暗双态（例如 `bg-white dark:bg-slate-900/90`、`border-slate-200 dark:border-white/10`、`text-slate-900 dark:text-white`）；
   - 棋盘单元格与数字方块在明亮模式下必须保证 WCAG AA 级（对比度 $\ge 4.5:1$）文本可读性。

