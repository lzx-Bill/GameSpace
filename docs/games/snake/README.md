# 贪吃蛇游戏

## 概述

经典的贪吃蛇游戏，玩家控制一条蛇在网格地图上移动，吃食物来增长身体，同时避免撞墙和咬到自己。

## 游戏特性

- 🎮 **流畅操作**：支持键盘方向键和 WASD 控制
- 🎯 **连击系统**：连续吃食物可获得额外分数加成
- 🎨 **酷炫特效**：发光蛇身、脉动食物、粒子背景
- 📊 **实时统计**：分数、长度、连击数等实时显示
- 🏆 **成绩记录**：自动保存游戏记录到数据库
- ⚡ **三种难度**：简单、中等、困难（蛇速不同）
- ⏸️ **暂停功能**：随时暂停/继续游戏

## 技术实现

### 前端模块

- **技术栈**：React + TypeScript + Zustand + Canvas API
- **动画库**：Framer Motion（UI 动画）、GSAP（数字滚动）
- **路径**：`apps/frontend/src/features/games/snake/`

### 后端模块

- **技术栈**：Spring Boot + SQLite (Spring Data JPA)
- **路径**：`apps/backend/games/src/main/java/com/gamespace/games/snake/`

## 目录结构

### 前端

```
apps/frontend/src/features/games/snake/
├── api/
│   └── index.ts              # API 调用
├── components/
│   ├── SnakeCanvas.tsx       # 游戏画布
│   ├── GameSettings.tsx      # 游戏设置
│   ├── GameStats.tsx         # 统计面板
│   ├── GameOverModal.tsx     # 结束弹窗
│   └── index.ts
├── hooks/
│   └── index.ts              # 游戏逻辑 Hooks
├── stores/
│   └── index.ts              # Zustand 状态管理
├── types/
│   └── index.ts              # 类型定义
└── index.ts                  # 统一导出
```

### 后端

```
apps/backend/games/
├── pom.xml
└── src/main/java/com/gamespace/games/
    └── snake/
        ├── controller/
        │   └── SnakeGameController.java
        ├── service/
        │   └── SnakeGameService.java
        ├── repository/
        │   └── SnakeGameDetailRepository.java
        ├── model/
        │   └── SnakeGameDetail.java
        └── dto/
            ├── SnakeGameRequest.java
            └── SnakeGameResponse.java
```

## 开发要点

### 游戏循环

使用 `setInterval` 实现游戏主循环，根据难度调整速度：
- 简单：150ms/帧
- 中等：100ms/帧
- 困难：70ms/帧

### 碰撞检测

- 墙壁碰撞：检查蛇头是否超出地图边界
- 自身碰撞：检查蛇头是否与蛇身任意部分重合

### 连击系统

连续吃食物增加连击数，分数计算公式：
```
score += 10 * currentCombo
```

### 数据持久化

采用混合数据模式：
- `game_records`：通用游戏记录（userId, gameType, score, duration）
- `snake_details`：蛇游戏专属详情（finalLength, foodEaten, maxCombo 等）

## 相关链接

- [游戏规则](./rules.md)
- [数据模型](./data-model.md)
- [AI 提示词](./ai-prompts.md)
