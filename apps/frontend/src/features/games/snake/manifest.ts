import { lazy } from "react";
import { GameManifest } from "../framework/types";
import { snakeApi } from "./api";

export const snakeManifest: GameManifest = {
  id: "snake",
  name: "贪吃蛇",
  description: "经典贪吃蛇游戏，控制蛇吃食物，避免撞墙和咬到自己",
  icon: "🐍",
  category: "街机",
  difficulty: "MEDIUM",
  isAvailable: true,
  controls: [
    { key: "W / ↑", label: "向上移动" },
    { key: "S / ↓", label: "向下移动" },
    { key: "A / ←", label: "向左移动" },
    { key: "D / →", label: "向右移动" },
    { key: "Space / P", label: "暂停 / 继续" }
  ],
  component: lazy(() => import("../../../pages/SnakeGamePage").then(m => ({ default: m.SnakeGamePage }))),
  customScoreSaver: async (payload) => {
    const extra = typeof payload.extraData === "object" && payload.extraData !== null ? payload.extraData : {};
    return snakeApi.submitGameRecord({
      score: payload.score,
      duration: payload.duration || 0,
      finalLength: extra.finalLength || 3,
      foodEaten: extra.foodEaten || 0,
      maxCombo: extra.maxCombo || 0,
      difficulty: extra.difficulty || "MEDIUM",
      gridSize: extra.gridSize || 20,
      finalHeadPosition: extra.finalHeadPosition || { x: 0, y: 0 },
      endReason: extra.endReason || "COLLISION",
      totalMoves: extra.totalMoves || 0
    });
  }
};
