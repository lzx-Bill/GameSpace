import { lazy } from "react";
import { GameManifest } from "../framework/types";

export const sokobanManifest: GameManifest = {
  id: "sokoban",
  name: "推箱子",
  description: "经典策略推箱子！10+ 渐进精选关卡、无限步撤销回溯与 3 星通关挑战！",
  icon: "📦",
  category: "策略",
  difficulty: "MEDIUM",
  isAvailable: true,
  controls: [
    { key: "W / A / S / D", label: "控制角色 4 向移动与推箱" },
    { key: "方向键", label: "方向键移动" },
    { key: "Z / U", label: "无限步撤销上一步" },
    { key: "R", label: "重置当前关卡" },
    { key: "N", label: "进入下一关" },
    { key: "P / ESC", label: "暂停 / 继续" }
  ],
  component: lazy(() => import("./components/SokobanGame").then(m => ({ default: m.SokobanGame })))
};
