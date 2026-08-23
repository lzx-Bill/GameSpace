import { GameManifest } from "../features/games/framework/types";
import {
  gamesRegistry,
  getAllGames,
  getAvailableGames,
  getGameById as getGameFromRegistry,
  getGamesByCategory
} from "../features/games/registry";

export interface GameConfig extends GameManifest {
  path: string;
}

export const games: GameConfig[] = gamesRegistry.map(g => ({
  ...g,
  path: `/games/${g.id}`
}));

export const getGameById = (id: string): GameConfig | undefined => {
  const found = getGameFromRegistry(id);
  if (!found) return undefined;
  return {
    ...found,
    path: `/games/${found.id}`
  };
};

export { getAllGames, getAvailableGames, getGamesByCategory };
