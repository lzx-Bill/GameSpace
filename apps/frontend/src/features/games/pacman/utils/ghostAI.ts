import { MAP_COLS, MAP_ROWS, TileType } from "../data/map";

export type GhostState = "CHASE" | "SCATTER" | "FRIGHTENED" | "EATEN";
export type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";

export interface GridPos {
  r: number;
  c: number;
}

export interface GhostConfig {
  id: "blinky" | "pinky" | "inky" | "clyde";
  name: string;
  color: string;
  scatterTarget: GridPos;
  spawnTile: GridPos;
}

export const GHOST_CONFIGS: GhostConfig[] = [
  {
    id: "blinky",
    name: "Blinky",
    color: "#ef4444", // 红色
    scatterTarget: { r: 0, c: MAP_COLS - 1 }, // 右上角
    spawnTile: { r: 9, c: 9 }
  },
  {
    id: "pinky",
    name: "Pinky",
    color: "#f472b6", // 粉色
    scatterTarget: { r: 0, c: 0 }, // 左上角
    spawnTile: { r: 10, c: 8 }
  },
  {
    id: "inky",
    name: "Inky",
    color: "#38bdf8", // 青色
    scatterTarget: { r: MAP_ROWS - 1, c: MAP_COLS - 1 }, // 右下角
    spawnTile: { r: 10, c: 9 }
  },
  {
    id: "clyde",
    name: "Clyde",
    color: "#fb923c", // 橙色
    scatterTarget: { r: MAP_ROWS - 1, c: 0 }, // 左下角
    spawnTile: { r: 10, c: 10 }
  }
];

export function getOppositeDirection(dir: Direction): Direction {
  switch (dir) {
    case "UP":
      return "DOWN";
    case "DOWN":
      return "UP";
    case "LEFT":
      return "RIGHT";
    case "RIGHT":
      return "LEFT";
  }
}

export function isWalkableTile(tile: TileType, forGhost = true): boolean {
  if (tile === 1) return false; // 墙体
  if (!forGhost && tile === 4) return false; // 玩家不能进幽灵房门
  return true;
}

// 计算两点之间的欧几里得距离平方
export function getDistanceSq(p1: GridPos, p2: GridPos): number {
  const dr = p1.r - p2.r;
  const dc = p1.c - p2.c;
  return dr * dr + dc * dc;
}

// 为幽灵计算下一个十字路口的最佳移动方向
export function chooseNextGhostDirection(
  ghostPos: GridPos,
  currentDir: Direction,
  targetPos: GridPos,
  grid: TileType[][],
  state: GhostState
): Direction {
  const directions: Direction[] = ["UP", "LEFT", "DOWN", "RIGHT"];
  const opposite = getOppositeDirection(currentDir);

  // 1. 如果处于惊吓逃跑模式，随机选择合法方向
  if (state === "FRIGHTENED") {
    const validMoves: Direction[] = [];
    for (const d of directions) {
      if (d === opposite) continue;
      const nextR = ghostPos.r + (d === "UP" ? -1 : d === "DOWN" ? 1 : 0);
      const nextC = ghostPos.c + (d === "LEFT" ? -1 : d === "RIGHT" ? 1 : 0);
      if (
        nextR >= 0 &&
        nextR < MAP_ROWS &&
        nextC >= 0 &&
        nextC < MAP_COLS &&
        isWalkableTile(grid[nextR][nextC], true)
      ) {
        validMoves.push(d);
      }
    }
    if (validMoves.length > 0) {
      return validMoves[Math.floor(Math.random() * validMoves.length)];
    }
    return opposite;
  }

  // 2. 普通追击或回基地模式：选择离目标距离最近的合法方向
  let bestDir: Direction = currentDir;
  let minDistance = Infinity;

  for (const d of directions) {
    if (d === opposite) continue; // 幽灵不可直接 180 度掉头

    const nextR = ghostPos.r + (d === "UP" ? -1 : d === "DOWN" ? 1 : 0);
    const nextC = ghostPos.c + (d === "LEFT" ? -1 : d === "RIGHT" ? 1 : 0);

    if (
      nextR >= 0 &&
      nextR < MAP_ROWS &&
      nextC >= 0 &&
      nextC < MAP_COLS &&
      isWalkableTile(grid[nextR][nextC], true)
    ) {
      const dist = getDistanceSq({ r: nextR, c: nextC }, targetPos);
      if (dist < minDistance) {
        minDistance = dist;
        bestDir = d;
      }
    }
  }

  return bestDir;
}

// 4 种 Ghost 独立 AI 目标计算
export function calculateGhostTarget(
  ghostId: "blinky" | "pinky" | "inky" | "clyde",
  ghostPos: GridPos,
  pacmanPos: GridPos,
  pacmanDir: Direction,
  blinkyPos: GridPos,
  state: GhostState,
  scatterTarget: GridPos
): GridPos {
  if (state === "SCATTER") {
    return scatterTarget;
  }
  if (state === "EATEN") {
    return { r: 9, c: 9 }; // 回家复活
  }

  switch (ghostId) {
    case "blinky":
      // Blinky: 直追型 -> 目标就是 Pac-Man 当前位置
      return pacmanPos;

    case "pinky": {
      // Pinky: 伏击型 -> 目标是 Pac-Man 前方 4 格
      const dr = pacmanDir === "UP" ? -4 : pacmanDir === "DOWN" ? 4 : 0;
      const dc = pacmanDir === "LEFT" ? -4 : pacmanDir === "RIGHT" ? 4 : 0;
      return { r: pacmanPos.r + dr, c: pacmanPos.c + dc };
    }

    case "inky": {
      // Inky: 夹击型 -> 先取 Pac-Man 前方 2 格，以 Blinky 坐标做对称延长向量
      const dr = pacmanDir === "UP" ? -2 : pacmanDir === "DOWN" ? 2 : 0;
      const dc = pacmanDir === "LEFT" ? -2 : pacmanDir === "RIGHT" ? 2 : 0;
      const mid = { r: pacmanPos.r + dr, c: pacmanPos.c + dc };
      return {
        r: mid.r + (mid.r - blinkyPos.r),
        c: mid.c + (mid.c - blinkyPos.c)
      };
    }

    case "clyde": {
      // Clyde: 徘徊型 -> 距离 > 8 时追击 Pac-Man，距离 <= 8 时撤退到左下角巡逻
      const dist = Math.sqrt(getDistanceSq(ghostPos, pacmanPos));
      if (dist > 8) {
        return pacmanPos;
      }
      return scatterTarget;
    }
  }
}
