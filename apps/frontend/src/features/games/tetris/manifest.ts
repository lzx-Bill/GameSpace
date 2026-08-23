import { lazy } from "react";
import { GameManifest } from "../framework/types";

export const tetrisManifest: GameManifest = {
  id: "tetris",
  name: "俄罗斯方块",
  description: "旋转、堆叠并消除方块，挑战更高等级与连击",
  icon: "🧱",
  category: "益智",
  difficulty: "HARD",
  isAvailable: true,
  controls: [
    { key: "← / →", label: "左右移动方块" },
    { key: "↑", label: "旋转方块" },
    { key: "↓", label: "加速下落 (软降)" },
    { key: "Space", label: "瞬间降落 (硬降)" },
    { key: "Shift", label: "暂存方块 (Hold)" },
    { key: "P", label: "暂停 / 继续" }
  ],
  component: lazy(() => import("./components/TetrisGame").then(m => ({ default: m.TetrisGame })))
};
