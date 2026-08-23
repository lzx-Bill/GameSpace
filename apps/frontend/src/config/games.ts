export interface GameConfig {
  id: string;
  name: string;
  description: string;
  icon: string;
  path: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  category: string;
  coverImage?: string;
  isAvailable: boolean;
}

export const games: GameConfig[] = [
  {
    id: "snake",
    name: "贪吃蛇",
    description: "经典贪吃蛇游戏，控制蛇吃食物，避免撞墙和咬到自己",
    icon: "🐍",
    path: "/games/snake",
    difficulty: "MEDIUM",
    category: "街机",
    isAvailable: true
  },
  {
    id: "tetris",
    name: "俄罗斯方块",
    description: "旋转、堆叠并消除方块，挑战更高等级与连击",
    icon: "🧱",
    path: "/games/tetris",
    difficulty: "HARD",
    category: "益智",
    isAvailable: true
  }
];

export const getGameById = (id: string): GameConfig | undefined => {
  return games.find(game => game.id.toLowerCase() === id.toLowerCase());
};

export const getAvailableGames = (): GameConfig[] => {
  return games.filter(game => game.isAvailable);
};

export const getGamesByCategory = (category: string): GameConfig[] => {
  return games.filter(game => game.category === category);
};
