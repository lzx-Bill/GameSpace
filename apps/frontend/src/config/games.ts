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
  }
];

export const getGameById = (id: string): GameConfig | undefined => {
  return games.find(game => game.id === id);
};

export const getAvailableGames = (): GameConfig[] => {
  return games.filter(game => game.isAvailable);
};

export const getGamesByCategory = (category: string): GameConfig[] => {
  return games.filter(game => game.category === category);
};
