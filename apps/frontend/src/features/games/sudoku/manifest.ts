import { lazy } from "react";
import { GameManifest } from "../framework/types";

export const sudokuManifest: GameManifest = {
  id: "sudoku",
  name: "数独",
  description: "9x9 纯粹逻辑推理！支持 4 级难度、笔记模式、智能高亮与求解步进提示。",
  icon: "🧩",
  category: "益智",
  difficulty: "MEDIUM",
  isAvailable: true,
  controls: [
    { key: "1 ~ 9", label: "填入数字 / 标记笔记" },
    { key: "N", label: "切换填数 / 笔记草稿模式" },
    { key: "Delete / Backspace", label: "清除选中格子" },
    { key: "H", label: "使用提示 (Hint)" },
    { key: "Ctrl + Z / U", label: "撤销上一步" },
    { key: "方向键 / 点击", label: "移动选框" }
  ],
  component: lazy(() => import("./components/SudokuGame").then(m => ({ default: m.SudokuGame })))
};
