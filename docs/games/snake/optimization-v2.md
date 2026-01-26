# 贪吃蛇游戏优化更新 v2

## 更新内容

### 1. ✅ 暂停时显示完整控制按钮

**问题**：暂停时右侧只显示"继续"按钮，缺少其他控制选项。

**修复**：
- 暂停时显示：继续、重新开始、退出游戏三个按钮
- 用户可以在暂停状态下直接重新开始或退出
- 无需继续游戏即可进行其他操作

```tsx
{!store.gameOver && (
  <div>
    <button onClick={store.togglePause}>
      {store.isPaused ? "▶️ 继续" : "⏸️ 暂停"}
    </button>
    <button onClick={handleRestart}>🔄 重新开始</button>
    <button onClick={handleExit}>🚪 退出游戏</button>
  </div>
)}
```

### 2. ✅ 修复游戏结束提示不消失问题

**问题**：游戏结束后"撞墙了"提示一直显示，未按预期1秒后消失。

**修复**：
- 使用 `useEffect` 正确监听游戏结束状态
- 确保提示在游戏结束时显示，1秒后自动消失
- 避免使用 render 阶段的 state 更新

```tsx
// 使用 useEffect 监听游戏结束
useEffect(() => {
  if (gameStarted && store.gameOver && !showGameOverToast) {
    setShowGameOverToast(true);
  }
}, [gameStarted, store.gameOver, showGameOverToast]);
```

### 3. ✅ 调整画布尺寸和地图选项

**问题**：
- 不同地图尺寸时画布右侧有空白
- 地图未完全覆盖左侧区域
- 缺少更多尺寸选项

**修复**：

#### 3.1 动态单元格大小
```tsx
// 根据地图大小动态调整单元格尺寸
const cellSize = gridSize <= 20 ? 25 : gridSize <= 25 ? 20 : 16;
const canvasSize = gridSize * cellSize;
```

| 地图大小 | 单元格大小 | 画布大小 |
|---------|-----------|---------|
| 15x15   | 25px      | 375x375 |
| 20x20   | 25px      | 500x500 |
| 25x25   | 20px      | 500x500 |
| 30x30   | 16px      | 480x480 |

#### 3.2 预设地图选项
```tsx
const mapSizes = [
  { value: 15, label: "小 (15x15)" },
  { value: 20, label: "中 (20x20)" },
  { value: 25, label: "大 (25x25)" },
  { value: 30, label: "超大 (30x30)" }
];
```

- 从滑动条改为按钮选择
- 4个预设尺寸，易于选择
- 每个尺寸画布大小适中

### 4. ✅ 优化游戏难度设置

**问题**：
- 初始速度都太快，难以操作
- 只有3个难度选项
- 缺少适合新手的速度

**修复**：

#### 4.1 调整速度值
```tsx
// 降低所有难度的速度（数值越大越慢）
const speeds = {
  EASY: 200,    // 原150 → 200ms
  MEDIUM: 150,  // 原100 → 150ms
  HARD: 100,    // 原70 → 100ms
  EXPERT: 70    // 新增专家难度
};
```

#### 4.2 新增专家难度
- **简单**：200ms - 适合新手学习
- **中等**：150ms - 正常游戏速度
- **困难**：100ms - 需要快速反应
- **专家**：70ms - 极限挑战

#### 4.3 显示速度信息
```tsx
<button>
  <div>简单</div>
  <div className="text-xs">200ms</div>
</button>
```

## 改动文件

1. [SnakeGamePage.tsx](apps/frontend/src/pages/SnakeGamePage.tsx)
   - 暂停时显示所有按钮
   - 使用 useEffect 监听游戏结束

2. [GameSettings.tsx](apps/frontend/src/features/games/snake/components/GameSettings.tsx)
   - 地图大小改为按钮选择
   - 4个预设尺寸选项
   - 新增专家难度
   - 显示速度信息

3. [types/index.ts](apps/frontend/src/features/games/snake/types/index.ts)
   - 添加 `EXPERT` 难度枚举

4. [stores/index.ts](apps/frontend/src/features/games/snake/stores/index.ts)
   - 调整所有难度速度值
   - 新增专家难度速度

5. [SnakeCanvas.tsx](apps/frontend/src/features/games/snake/components/SnakeCanvas.tsx)
   - 动态计算单元格大小
   - 确保画布完全填充

## 用户体验提升

### 暂停功能增强
- ✅ 暂停状态下可以直接重新开始
- ✅ 暂停状态下可以直接退出
- ✅ 更灵活的控制流程

### 视觉反馈改善
- ✅ 游戏结束提示正常消失
- ✅ 画布尺寸自适应
- ✅ 无空白区域

### 难度系统优化
- ✅ 更合理的速度设置
- ✅ 更多难度选择
- ✅ 显示速度参数便于选择

### 地图选项改进
- ✅ 预设尺寸便于选择
- ✅ 4种尺寸满足不同需求
- ✅ 画布大小适中

## 技术细节

### 动态单元格计算
```tsx
// 确保画布大小在合理范围内（375-500px）
const cellSize = gridSize <= 20 ? 25 : gridSize <= 25 ? 20 : 16;
```

### 游戏结束状态管理
```tsx
// 使用 useEffect 避免 render 阶段 state 更新
useEffect(() => {
  if (gameStarted && store.gameOver && !showGameOverToast) {
    setShowGameOverToast(true);
  }
}, [gameStarted, store.gameOver, showGameOverToast]);
```

### 难度速度映射
```tsx
const getSpeedByDifficulty = (difficulty: string): number => {
  switch (difficulty) {
    case "EASY": return 200;
    case "MEDIUM": return 150;
    case "HARD": return 100;
    case "EXPERT": return 70;
    default: return 150;
  }
};
```

---

**更新时间**：2026-01-26  
**版本**：v2.0  
**更新类型**：功能优化 + Bug 修复
