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

### 步骤 2：定制游戏玩法逻辑与多端适配
进入 `apps/frontend/src/features/games/<game-id>/`：
1. **完善 Store** (`stores/use<PascalName>Store.ts`)：
   - 增加游戏特有的物理/状态变量（如网格、方块、障碍物、速度等）；
   - 实现帧更新或定时器循环。
2. **实现视图、双轨操作与触控** (`components/<PascalName>Game.tsx`)：
   - 在 `GameContainer` 的 children 区域内渲染 Canvas 或 CSS 棋盘；
   - **双轨按键监听**：必须同时支持 `Arrow*` 方向键与 `W/A/S/D`（`key.toLowerCase()` 兼容大小写）；
   - **Grid 棋盘对称**：Grid 容器必须指定 `grid-cols-N grid-rows-N aspect-square`，所有子单元格强制 `aspect-square w-full h-full`；
   - **移动端触控**：挂载 `VirtualDPad` 或原生滑动/轻触手势；
   - 在游戏结束触发时，调用 `syncScore` 自动持久化成绩到后端。

---

### 步骤 3：多端视觉推演自检 (Visual Checklist)
在运行自动化测试前，必须进行以下多端空间自检：
- [ ] **PC 宽屏 ($\ge 1024\text{px}$)**：居中聚合于 `max-w-7xl`，无大面积死黑空隙；
- [ ] **平板端 ($768\text{px} \sim 1023\text{px}$)**：中央舞台居中优先，触控区域舒适；
- [ ] **移动端 ($< 768\text{px}$)**：单列铺满无横向溢出，顶部 Mini-HUD 正常显示分值；
- [ ] **网格形变**：棋盘单元格无论数字大小或空置，均保持严格 1:1 正方形。
- [ ] **明暗双色对比度**：在 Light 模式与 Dark 模式下文字与背景对比度清晰，无黑底残留或白底白字。
- [ ] **多语言动态覆盖**：按键操作指南、分类、难度与提示文案在中英双语下无乱码或遗漏。

---

### 步骤 3.5：真实浏览器截屏矩阵验收 (Visual Capture Audit)
凡涉及任何 UI、排版、主题切换或多语言改造，**严禁跳过截图验收**：
1. 运行自动化全页面截图工具：
   ```bash
   node scripts/capture-all.mjs
   ```
2. Agent 使用 `view_file` 工具逐一审查输出截图目录中的 PNG 图像：
   - 检查 `Light + zh-CN`、`Dark + zh-CN`、`Light + en-US`、`Dark + en-US` 各状态下的渲染效果；
   - 重点审查棋盘网格、按钮文字、侧边栏 Aside、操作指南与 Game Over 结算弹窗。

---

### 步骤 4：一键体检与全栈质量验证 (Doctor Harness)
每次完成编码或修改后，**必须**在根目录执行：
```bash
npm run doctor
```
Doctor 套件会自动按顺序执行：
1. **Plugin Registry 合规性检查**（ID 唯一性、依赖合法性）；
2. **前端 TypeScript 静态检查与 Vite 生产构建** (`tsc --noEmit && vite build`)；
3. **后端 TypeScript 编译与 Vitest 100% 覆盖率门禁** (`npm --prefix apps/backend run test:coverage`)；
4. **SQLite 数据库路径与连接诊断**。

如果任何一步报错，Doctor 会输出精确定位，请根据日志提示修复直至 100% 绿色通过。

