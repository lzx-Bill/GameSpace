import { lazy } from "react";
import { GameManifest } from "../framework/types";

export const pianoTilesManifest: GameManifest = {
  id: "piano-tiles",
  name: "别踩白块",
  description: "极速指尖律动！在 4 条音轨上连续敲击黑块，奏响传世钢琴名曲，挑战速度与连击极限！",
  icon: "🎹",
  category: "节奏",
  difficulty: "HARD",
  isAvailable: true,
  controls: [
    { key: "D / F / J / K", label: "对应 4 条音轨敲击" },
    { key: "1 / 2 / 3 / 4", label: "副按键对应 4 轨" },
    { key: "鼠标 / 触控点击", label: "直接点击音轨黑块" },
    { key: "P / ESC", label: "暂停 / 继续" }
  ],
  component: lazy(() => import("./components/PianoTilesGame").then(m => ({ default: m.PianoTilesGame })))
};
