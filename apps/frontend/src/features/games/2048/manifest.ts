import { lazy } from "react";
import { GameManifest } from "../framework/types";

export const game2048Manifest: GameManifest = {
  id: "2048",
  name: "2048",
  description: "2048 经典玩法，挑战更高得分！",
  icon: "🔢",
  category: "益智",
  difficulty: "MEDIUM",
  isAvailable: true,
  controls: [
    { key: "W / ↑", label: "向上操作" },
    { key: "S / ↓", label: "向下操作" },
    { key: "A / ←", label: "向左操作" },
    { key: "D / →", label: "向右操作" },
    { key: "P", label: "暂停 / 继续" }
  ],
  component: lazy(() => import("./components/Game2048Game").then(m => ({ default: m.Game2048Game })))
};
