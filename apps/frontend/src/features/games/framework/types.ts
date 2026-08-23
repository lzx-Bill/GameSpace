import { ReactNode } from "react";

export type GameDifficulty = "EASY" | "MEDIUM" | "HARD";

export interface GameControlGuide {
  key: string;
  label: string;
  description?: string;
}

export interface GameScorePayload {
  score: number;
  duration?: number;
  extraData?: Record<string, any> | string;
}

export interface GameComponentProps {
  onGameOver: (payload: GameScorePayload) => void;
  onScoreUpdate?: (score: number) => void;
  isPaused?: boolean;
  onPauseToggle?: () => void;
  difficulty?: GameDifficulty;
}

export interface GameManifest {
  /** 唯一游戏标识符（如 'snake', 'tetris', '2048'） */
  id: string;
  /** 游戏展示名称 */
  name: string;
  /** 游戏简短描述 */
  description: string;
  /** 图标或 Emoji（如 '🐍', '🧱'） */
  icon: string;
  /** 游戏所属分类（如 '街机', '益智', '动作'） */
  category: string;
  /** 推荐或默认难度 */
  difficulty: GameDifficulty;
  /** 封面图片（可选） */
  coverImage?: string;
  /** 是否可用/上线 */
  isAvailable: boolean;
  /** 操作控制指南（在游戏内控制面板与帮助中显示） */
  controls: GameControlGuide[];
  /** 游戏主渲染组件 */
  component: React.ComponentType<any>;
  /** 自定义战绩保存函数（可选，默认使用通用 POST /api/games/records） */
  customScoreSaver?: (payload: GameScorePayload) => Promise<any>;
}
