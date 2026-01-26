# 贪吃蛇游戏 - AI 开发提示词

本文档为 AI 助手提供游戏开发的专属提示词和注意事项。

## 开发规范

### 1. 模块化原则

- ✅ 游戏逻辑独立于 UI 组件
- ✅ 使用 Zustand 管理游戏状态
- ✅ 分离业务逻辑和渲染逻辑
- ✅ 公共功能抽取到 `game-core` 模块

### 2. UI 动效强制要求

根据 `docs/development/ui-animation-guide.md`：

- ✅ 使用 Framer Motion 实现页面过渡和组件动画
- ✅ 使用 GSAP 实现分数数字滚动动画
- ✅ 使用 Canvas API 绘制发光蛇身和脉动食物
- ✅ 粒子背景使用 ParticleBackground 组件
- ❌ 禁止静态卡片、纯色背景、无过渡的页面切换

### 3. 代码风格

- 使用 TypeScript 严格模式
- 组件使用函数式 + Hooks
- 状态管理使用 Zustand
- 异步请求使用 React Query（如需要）
- CSS 使用 Tailwind CSS

## 常见问题处理

### Q1: 如何添加新的游戏功能？

1. 在 `stores/index.ts` 中添加状态和方法
2. 在 `components/` 中创建新的 UI 组件
3. 在 `hooks/` 中封装复杂逻辑
4. 更新 `types/index.ts` 类型定义

### Q2: 如何优化游戏性能？

- Canvas 使用 `requestAnimationFrame` 而非 `setInterval`
- 减少不必要的状态更新
- 使用 React.memo 包裹纯展示组件
- Canvas 绘制使用离屏 Canvas 预渲染

### Q3: 如何添加新的游戏模式？

1. 在 `types/index.ts` 添加新的枚举或接口
2. 在 `stores/index.ts` 添加模式切换逻辑
3. 在 `components/GameSettings.tsx` 添加选项
4. 根据模式调整游戏规则

## 扩展方向

### 后续可添加的功能

1. **道具系统**
   - 加速道具
   - 减速道具
   - 穿墙道具
   - 缩短蛇身道具

2. **特殊食物**
   - 黄金食物（多倍分数）
   - 彩虹食物（随机效果）
   - 炸弹食物（减少蛇长）

3. **关卡模式**
   - 预设障碍物
   - 限时挑战
   - 收集任务

4. **多人模式**
   - 双人对战
   - 团队协作
   - 排位赛

5. **成就系统**
   - 吃满 100 个食物
   - 达到 50 连击
   - 存活 5 分钟

## AI 开发建议

### 添加新游戏时

1. 先阅读 `docs/development/adding-new-game.md`
2. 复制 `apps/frontend/src/features/games/_template/` 作为起点
3. 遵循贪吃蛇的代码结构
4. 确保 UI 动效符合规范
5. 更新 `config/games.ts` 添加游戏入口

### 修改现有游戏时

1. 先理解当前实现逻辑
2. 确保不破坏现有功能
3. 保持代码风格一致
4. 更新相关文档和注释

### 调试技巧

1. 使用 React DevTools 查看状态
2. 使用 Zustand DevTools 跟踪状态变化
3. Console.log 在关键位置输出调试信息
4. 使用 Chrome Performance 面板分析性能

## 示例代码片段

### 添加新的游戏状态

```typescript
// stores/index.ts
export const useSnakeGameStore = create<SnakeGameStore>((set, get) => ({
  // ... 现有状态
  
  // 新增状态
  powerUps: [],
  
  // 新增方法
  addPowerUp: (powerUp: PowerUp) => {
    set(state => ({
      powerUps: [...state.powerUps, powerUp]
    }));
  }
}));
```

### 添加新的 Canvas 特效

```typescript
// components/SnakeCanvas.tsx
useEffect(() => {
  const ctx = canvas.getContext("2d");
  
  // 绘制粒子特效
  particles.forEach(particle => {
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    ctx.fillStyle = particle.color;
    ctx.fill();
  });
}, [particles]);
```

## 相关文档

- [游戏规则](./rules.md)
- [数据模型](./data-model.md)
- [添加新游戏指南](../../development/adding-new-game.md)
- [UI 动效规范](../../development/ui-animation-guide.md)
