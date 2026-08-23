---
name: game-creator
description: Comprehensive workflow guide for AI Agents to scaffold, implement, modify, and verify games in GameSpace using the Plugin-Registry architecture and Doctor Harness.
---

# Game Creator Skill (游戏创建与重构技能指南)

本技能手册指导 AI Agent 在 GameSpace 仓库中以最高的质量标准新增游戏、修改游戏逻辑或扩展数据结构。

---

## 1. 核心开发流程

```mermaid
flowchart LR
    A[1. 运行脚手架 scaffold-game] --> B[2. 实现核心逻辑 Canvas/Board]
    B --> C[3. 接入 GameContainer 与 Store]
    C --> D[4. 运行 npm run doctor 自动验证]
```

---

## 2. 步骤详解

### 步骤 1：生成游戏插件骨架
运行脚手架命令生成模板：
```bash
node scripts/scaffold-game.mjs --id <game-id> --name "<Game Name>" --category "<Category>" --icon "<Icon>"
```
或者在项目根目录下：
```bash
npm run game:new -- --id <game-id> --name "<Game Name>"
```
脚手架会自动：
1. 创建 `apps/frontend/src/features/games/<game-id>/` 目录结构；
2. 生成合规的 `manifest.ts`；
3. 生成集成 `GameContainer` 的 React 组件与 Zustand 状态管理 Store；
4. 自动在 `apps/frontend/src/features/games/registry.ts` 中注册该游戏。

---

### 步骤 2：定制游戏玩法逻辑
进入 `apps/frontend/src/features/games/<game-id>/`：
1. **完善 Store** (`stores/use<PascalName>Store.ts`)：
   - 增加游戏特有的物理/状态变量（如网格、方块、障碍物、速度等）；
   - 实现帧更新或定时器循环。
2. **实现视图与操作** (`components/<PascalName>Game.tsx`)：
   - 在 `GameContainer` 的 children 区域内渲染 Canvas 或 CSS 棋盘；
   - 监听键盘、触控或鼠标操作；
   - 在游戏结束触发时，调用 `syncScore` 自动持久化成绩到后端。

---

### 步骤 3：一键体检与质量验证 (Doctor Harness)
每次完成编码或修改后，**必须**在根目录执行：
```bash
npm run doctor
```
Doctor 套件会自动按顺序执行：
1. **Plugin Registry 合规性检查**（ID 唯一性、依赖合法性）；
2. **前端 TypeScript 静态检查与 Vite 生产构建** (`tsc --noEmit && vite build`)；
3. **后端 Java 多模块编译与单元测试** (`mvn test`)；
4. **SQLite 数据库路径与连接诊断**。

如果任何一步报错，Doctor 会输出精确定位，请根据日志提示修复直至 100% 绿色通过。
