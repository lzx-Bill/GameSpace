import { lazy } from "react";
import { GameManifest } from "../framework/types";

export const flappyBirdManifest: GameManifest = {
  id: "flappy-bird",
  name: "Flappy Bird",
  description: "经典像素鸟冒险！控制小鸟穿梭在层层高低水管之间，挑战无尽极限高分！",
  icon: "🐦",
  category: "街机",
  difficulty: "MEDIUM",
  isAvailable: true,
  controls: [
    { key: "Space / W / ↑", label: "拍打翅膀 / 向上跳跃" },
    { key: "鼠标点击 / 触控", label: "点击屏幕任意区域起飞" },
    { key: "P / ESC", label: "暂停 / 继续" }
  ],
  component: lazy(() => import("./components/FlappyBirdGame").then(m => ({ default: m.FlappyBirdGame })))
};
