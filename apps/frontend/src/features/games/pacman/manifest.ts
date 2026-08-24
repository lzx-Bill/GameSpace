import { lazy } from "react";
import { GameManifest } from "../framework/types";

export const pacmanManifest: GameManifest = {
  id: "pacman",
  name: "吃豆人",
  description: "经典街机吃豆人！4 种独立 Ghost AI 行为树、能量豆变蓝反杀幽灵、双向穿越隧道与水果奖励！",
  icon: "🟡",
  category: "街机",
  difficulty: "HARD",
  isAvailable: true,
  controls: [
    { key: "W / A / S / D", label: "控制吃豆人 4 向移动" },
    { key: "方向键", label: "方向键转向" },
    { key: "触控 / 虚拟方向键", label: "移动端触控转向" },
    { key: "P / ESC", label: "暂停 / 继续" }
  ],
  component: lazy(() => import("./components/PacmanGame").then(m => ({ default: m.PacmanGame })))
};
