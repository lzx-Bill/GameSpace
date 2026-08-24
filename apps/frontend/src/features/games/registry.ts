import { game2048Manifest } from "./2048/manifest";
import { flappyBirdManifest } from "./flappy-bird/manifest";
import { GameManifest } from "./framework/types";
import { pacmanManifest } from "./pacman/manifest";
import { pianoTilesManifest } from "./piano-tiles/manifest";
import { snakeManifest } from "./snake/manifest";
import { sokobanManifest } from "./sokoban/manifest";
import { sudokuManifest } from "./sudoku/manifest";
import { tetrisManifest } from "./tetris/manifest";

/**
 * 全局游戏注册列表
 * 新增游戏时，只需在此数组中引入并添加对应的 GameManifest 即可！
 */
export const gamesRegistry: GameManifest[] = [
  snakeManifest,
  tetrisManifest,
  game2048Manifest,
  flappyBirdManifest,
  sudokuManifest,
  pianoTilesManifest,
  sokobanManifest,
  pacmanManifest
];

/**
 * 获取游戏的访问路径
 */
export const getGamePath = (id: string): string => {
  return `/games/${id.toLowerCase()}`;
};

/**
 * 获取所有已注册的游戏
 */
export const getAllGames = (): GameManifest[] => {
  return gamesRegistry;
};

/**
 * 获取所有可玩的已上线游戏
 */
export const getAvailableGames = (): GameManifest[] => {
  return gamesRegistry.filter(game => game.isAvailable);
};

/**
 * 根据 ID 获取游戏（支持大小写不敏感）
 */
export const getGameById = (id: string): GameManifest | undefined => {
  if (!id) return undefined;
  return gamesRegistry.find(game => game.id.toLowerCase() === id.toLowerCase());
};

/**
 * 根据分类获取游戏
 */
export const getGamesByCategory = (category: string): GameManifest[] => {
  return gamesRegistry.filter(game => game.category === category);
};

/**
 * 动态注册新游戏（支持运行时或插件加载）
 */
export const registerGame = (manifest: GameManifest): void => {
  const exists = gamesRegistry.some(g => g.id.toLowerCase() === manifest.id.toLowerCase());
  if (exists) {
    console.warn(`[GameRegistry] Game with id "${manifest.id}" is already registered. Skipping.`);
    return;
  }
  gamesRegistry.push(manifest);
};
