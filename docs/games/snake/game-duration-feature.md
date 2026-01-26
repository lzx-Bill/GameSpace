# 贪吃蛇游戏时长统计功能

## 修改内容

### 1. 前端游戏时长记录 ✅

**文件**: `apps/frontend/src/features/games/snake/stores/index.ts`

- 修改 `saveGameRecord` 方法，将游戏时长从毫秒转换为秒
- 原来: `duration = Date.now() - startTime` (毫秒)
- 现在: `duration = Math.floor((Date.now() - startTime) / 1000)` (秒)

```typescript
// 计算游戏时长（转换为秒）
const durationMs = state.startTime ? Date.now() - state.startTime : 0;
const duration = Math.floor(durationMs / 1000); // 转换为秒
```

### 2. 游戏中实时显示时长 ✅

**文件**: `apps/frontend/src/features/games/snake/components/GameStats.tsx`

新增功能：
- 添加 `startTime` 和 `gameOver` props
- 使用 `useEffect` 每秒更新一次游戏时长
- 格式化时间显示 (MM:SS)
- 游戏结束时固定显示最终时间

```typescript
const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};
```

**显示效果**：
- 游戏进行中：实时更新 (例如: 1:23)
- 游戏结束后：显示最终时间

### 3. 个人中心游戏时长显示 ✅

**文件**: `apps/frontend/src/pages/ProfilePage.tsx`

`formatDuration` 函数正确处理秒单位：
```typescript
const formatDuration = (seconds: number) => {
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  if (hours > 0) return `${hours}小时${mins}分钟`;
  return `${mins}分钟`;
};
```

### 4. 后端数据存储 ✅

后端已正确保存游戏时长（秒）：

**文件**: `apps/backend/games/src/main/java/com/gamespace/games/snake/service/SnakeGameService.java`

```java
GameRecord gameRecord = gameRecordService.createGameRecord(
    userId,
    GAME_TYPE,
    request.getScore(),
    request.getDuration()  // 单位：秒
);
```

## 数据流向

```
游戏开始
  ↓
startTime = Date.now()  (前端记录开始时间)
  ↓
游戏进行中 (每秒更新显示)
  ↓
游戏结束
  ↓
duration = floor((Date.now() - startTime) / 1000)  (转换为秒)
  ↓
提交到后端保存
  ↓
个人中心读取并显示
```

## 测试步骤

1. **启动服务**
   ```bash
   # 后端
   .\start-games.ps1
   
   # 前端
   cd apps/frontend
   npm run dev
   ```

2. **测试游戏时长记录**
   - 访问 http://localhost:3091/games/snake
   - 开始游戏
   - 观察右侧统计面板的"时长"实时更新
   - 游戏结束后查看最终时长

3. **测试个人中心显示**
   - 访问 http://localhost:3091/profile
   - 点击"我的游戏" Tab
   - 查看贪吃蛇卡片的"总时长"
   - 点击"查看详情"，查看每局游戏的时长

## 效果展示

### 游戏中显示
```
⏱️ 时长
   2:35
```

### 个人中心 - 游戏卡片
```
游玩次数: 5
总时长: 12分钟
最近: 2026/01/27
```

### 个人中心 - 游戏详情
```
得分: 150
时长: 2分35秒
2026-01-27 10:30:25
```

## 注意事项

1. ✅ 游戏时长单位统一为**秒**
2. ✅ 前端提交时已转换为秒
3. ✅ 后端按秒存储
4. ✅ 个人中心显示时正确格式化
5. ✅ 实时显示每秒更新一次

## 完成状态

- [x] 前端游戏时长记录（秒）
- [x] 游戏中实时显示时长
- [x] 游戏结束后正确提交
- [x] 后端正确存储
- [x] 个人中心正确显示
- [x] 格式化时间显示
