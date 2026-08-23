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

## 4. 后端战绩数据管理与 SPI

- **通用游戏**：直接调用通用的 `POST /api/games/records`（通过 `useGameScoreSync` 自动处理）。
  - 基础字段：`gameType`, `score`, `duration`, `extraData`。
  - 0 行后端代码即可直接支持排行榜与个人战绩档案！
- **复杂游戏**：若需专属详情（如录像回放、蛇身详情表），在 `apps/backend/games/src/main/java/com/gamespace/games/<gameName>/` 实现专用服务，并在 `manifest.ts` 中配置 `customScoreSaver`。

---

## 5. Agent 工作流与脚手架命令

- 快速脚手架新游戏：
  ```bash
  npm run game:new -- --id flappy-bird --name "笨鸟先飞" --category "街机"
  ```
- 修改与验证门禁：
  ```bash
  npm run doctor
  ```
  在修改任何代码后，必须执行 `npm run doctor` 确保类型检查、前后端构建及单元测试全部为绿灯（100% 通过）。
