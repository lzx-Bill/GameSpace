import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  MAP_COLS,
  MAP_ROWS,
  PACMAN_DEFAULT_MAP,
  PACMAN_SPAWN,
  TILE_SIZE,
  TileType,
  TUNNEL_ROW
} from "../data/map";
import {
  calculateGhostTarget,
  chooseNextGhostDirection,
  Direction,
  GHOST_CONFIGS,
  GhostConfig,
  GhostState,
  GridPos,
  isWalkableTile
} from "../utils/ghostAI";

export interface GhostEntity {
  id: "blinky" | "pinky" | "inky" | "clyde";
  name: string;
  color: string;
  x: number; // 像素坐标
  y: number;
  dir: Direction;
  state: GhostState;
  scatterTarget: GridPos;
  spawnTile: GridPos;
}

export interface FloatingText {
  id: number;
  text: string;
  x: number;
  y: number;
  color: string;
  alpha: number;
}

export interface PacmanState {
  grid: TileType[][];
  pacmanX: number;
  pacmanY: number;
  pacmanDir: Direction;
  nextDir: Direction;
  mouthAngle: number;
  ghosts: GhostEntity[];
  floatingTexts: FloatingText[];
  score: number;
  highScore: number;
  lives: number;
  dotsRemaining: number;
  totalDots: number;
  ghostsEatenChain: number;
  frightenedRemaining: number; // 剩余惊吓时间 (毫秒)
  isGameOver: boolean;
  isWon: boolean;
  isPaused: boolean;
  isPlaying: boolean;
  round: number;
  startTime: number | null;

  startGame: () => void;
  setNextDirection: (dir: Direction) => void;
  tick: () => {
    dotEaten: boolean;
    energizerEaten: boolean;
    ghostEaten: number | null;
    pacmanDied: boolean;
  };
  togglePause: () => void;
  resetGame: () => void;
}

const PACMAN_SPEED = 2.4;
const GHOST_SPEED = 2.0;
const FRIGHTENED_SPEED = 1.3;
const EATEN_SPEED = 4.0;
const FRIGHTENED_TIME = 7500;

function createInitialGhosts(): GhostEntity[] {
  return GHOST_CONFIGS.map((cfg) => ({
    id: cfg.id,
    name: cfg.name,
    color: cfg.color,
    x: cfg.spawnTile.c * TILE_SIZE + TILE_SIZE / 2,
    y: cfg.spawnTile.r * TILE_SIZE + TILE_SIZE / 2,
    dir: "UP",
    state: "SCATTER",
    scatterTarget: cfg.scatterTarget,
    spawnTile: cfg.spawnTile
  }));
}

function countTotalDots(map: TileType[][]): number {
  let count = 0;
  for (const row of map) {
    for (const tile of row) {
      if (tile === 2 || tile === 3) count++;
    }
  }
  return count;
}

export const usePacmanStore = create<PacmanState>()(
  persist(
    (set, get) => {
      let floatingId = 1;
      let globalTimer = 0;

      return {
        grid: PACMAN_DEFAULT_MAP.map((r) => [...r]),
        pacmanX: PACMAN_SPAWN.c * TILE_SIZE + TILE_SIZE / 2,
        pacmanY: PACMAN_SPAWN.r * TILE_SIZE + TILE_SIZE / 2,
        pacmanDir: "LEFT",
        nextDir: "LEFT",
        mouthAngle: 0.25,
        ghosts: createInitialGhosts(),
        floatingTexts: [],
        score: 0,
        highScore: 0,
        lives: 3,
        dotsRemaining: countTotalDots(PACMAN_DEFAULT_MAP),
        totalDots: countTotalDots(PACMAN_DEFAULT_MAP),
        ghostsEatenChain: 0,
        frightenedRemaining: 0,
        isGameOver: false,
        isWon: false,
        isPaused: false,
        isPlaying: false,
        round: 1,
        startTime: null,

        startGame: () => {
          floatingId = 1;
          globalTimer = 0;
          const freshGrid = PACMAN_DEFAULT_MAP.map((r) => [...r]);
          const dots = countTotalDots(freshGrid);

          set({
            grid: freshGrid,
            pacmanX: PACMAN_SPAWN.c * TILE_SIZE + TILE_SIZE / 2,
            pacmanY: PACMAN_SPAWN.r * TILE_SIZE + TILE_SIZE / 2,
            pacmanDir: "LEFT",
            nextDir: "LEFT",
            mouthAngle: 0.25,
            ghosts: createInitialGhosts(),
            floatingTexts: [],
            score: 0,
            lives: 3,
            dotsRemaining: dots,
            totalDots: dots,
            ghostsEatenChain: 0,
            frightenedRemaining: 0,
            isGameOver: false,
            isWon: false,
            isPaused: false,
            isPlaying: true,
            round: 1,
            startTime: Date.now()
          });
        },

        setNextDirection: (dir: Direction) => {
          set({ nextDir: dir });
        },

        togglePause: () => {
          set((state) => ({ isPaused: !state.isPaused }));
        },

        resetGame: () => {
          get().startGame();
        },

        tick: () => {
          const state = get();
          if (!state.isPlaying || state.isGameOver || state.isWon || state.isPaused) {
            return { dotEaten: false, energizerEaten: false, ghostEaten: null, pacmanDied: false };
          }

          let dotEaten = false;
          let energizerEaten = false;
          let ghostEatenScore: number | null = null;
          let pacmanDied = false;

          let {
            grid,
            pacmanX,
            pacmanY,
            pacmanDir,
            nextDir,
            score,
            highScore,
            lives,
            dotsRemaining,
            ghosts,
            frightenedRemaining,
            ghostsEatenChain,
            floatingTexts
          } = state;

          globalTimer += 16;

          // 1. 尝试将 Pac-Man 转向预输入的 nextDir (Corner pre-buffering)
          const currentR = Math.floor(pacmanY / TILE_SIZE);
          const currentC = Math.floor(pacmanX / TILE_SIZE);
          const centerTileX = currentC * TILE_SIZE + TILE_SIZE / 2;
          const centerTileY = currentR * TILE_SIZE + TILE_SIZE / 2;

          // 检查在当前格子中心附近能否转弯
          const nextR = currentR + (nextDir === "UP" ? -1 : nextDir === "DOWN" ? 1 : 0);
          const nextC = currentC + (nextDir === "LEFT" ? -1 : nextDir === "RIGHT" ? 1 : 0);

          if (
            nextR >= 0 &&
            nextR < MAP_ROWS &&
            nextC >= 0 &&
            nextC < MAP_COLS &&
            isWalkableTile(grid[nextR][nextC], false)
          ) {
            // 如果与当前轴垂直，必须靠近格子中心才能拐弯
            const isTurn =
              (pacmanDir === "LEFT" || pacmanDir === "RIGHT") &&
              (nextDir === "UP" || nextDir === "DOWN") ||
              (pacmanDir === "UP" || pacmanDir === "DOWN") &&
              (nextDir === "LEFT" || nextDir === "RIGHT");

            if (!isTurn || (Math.abs(pacmanX - centerTileX) < 4 && Math.abs(pacmanY - centerTileY) < 4)) {
              if (isTurn) {
                pacmanX = centerTileX;
                pacmanY = centerTileY;
              }
              pacmanDir = nextDir;
            }
          }

          // 2. Pac-Man 沿 pacmanDir 移动
          const targetR = currentR + (pacmanDir === "UP" ? -1 : pacmanDir === "DOWN" ? 1 : 0);
          const targetC = currentC + (pacmanDir === "LEFT" ? -1 : pacmanDir === "RIGHT" ? 1 : 0);

          let canMove = true;
          if (
            targetR >= 0 &&
            targetR < MAP_ROWS &&
            targetC >= 0 &&
            targetC < MAP_COLS &&
            !isWalkableTile(grid[targetR][targetC], false)
          ) {
            // 撞墙对齐到格子中心
            if (pacmanDir === "LEFT" && pacmanX <= centerTileX) canMove = false;
            if (pacmanDir === "RIGHT" && pacmanX >= centerTileX) canMove = false;
            if (pacmanDir === "UP" && pacmanY <= centerTileY) canMove = false;
            if (pacmanDir === "DOWN" && pacmanY >= centerTileY) canMove = false;
          }

          if (canMove) {
            pacmanX += pacmanDir === "LEFT" ? -PACMAN_SPEED : pacmanDir === "RIGHT" ? PACMAN_SPEED : 0;
            pacmanY += pacmanDir === "UP" ? -PACMAN_SPEED : pacmanDir === "DOWN" ? PACMAN_SPEED : 0;
          }

          // 隧道左右边缘传送
          if (currentR === TUNNEL_ROW) {
            if (pacmanX < 0) pacmanX = MAP_COLS * TILE_SIZE;
            if (pacmanX > MAP_COLS * TILE_SIZE) pacmanX = 0;
          }

          // 3. 吃豆子与大能量豆
          const tileAtPacman = grid[currentR]?.[currentC];
          let newGrid = grid;
          let newScore = score;
          let newDotsRemaining = dotsRemaining;
          let newFrightened = frightenedRemaining > 0 ? Math.max(0, frightenedRemaining - 16) : 0;
          let newChain = ghostsEatenChain;

          if (tileAtPacman === 2) {
            // 普通小豆子
            newGrid = grid.map((r, ri) => (ri === currentR ? [...r] : r));
            newGrid[currentR][currentC] = 0;
            newScore += 10;
            newDotsRemaining -= 1;
            dotEaten = true;
          } else if (tileAtPacman === 3) {
            // 大能量豆 (Energizer)
            newGrid = grid.map((r, ri) => (ri === currentR ? [...r] : r));
            newGrid[currentR][currentC] = 0;
            newScore += 50;
            newDotsRemaining -= 1;
            energizerEaten = true;
            newFrightened = FRIGHTENED_TIME;
            newChain = 0; // 重置连杀链
          }

          // 4. 幽灵移动与状态机
          const blinky = ghosts.find((g) => g.id === "blinky") || ghosts[0];
          const blinkyTile: GridPos = {
            r: Math.floor(blinky.y / TILE_SIZE),
            c: Math.floor(blinky.x / TILE_SIZE)
          };
          const pacmanTile: GridPos = { r: currentR, c: currentC };

          const updatedGhosts = ghosts.map((ghost) => {
            let ghostState = ghost.state;

            if (newFrightened > 0 && ghostState !== "EATEN") {
              ghostState = "FRIGHTENED";
            } else if (newFrightened === 0 && ghostState === "FRIGHTENED") {
              // 恢复正常追击/散开模式
              ghostState = globalTimer % 20000 < 6000 ? "SCATTER" : "CHASE";
            } else if (ghostState === "EATEN") {
              // 检查是否回到幽灵房复活
              const gR = Math.floor(ghost.y / TILE_SIZE);
              const gC = Math.floor(ghost.x / TILE_SIZE);
              if (Math.abs(gR - 9) <= 1 && Math.abs(gC - 9) <= 1) {
                ghostState = "CHASE";
              }
            } else {
              ghostState = globalTimer % 20000 < 6000 ? "SCATTER" : "CHASE";
            }

            const currentGR = Math.floor(ghost.y / TILE_SIZE);
            const currentGC = Math.floor(ghost.x / TILE_SIZE);
            const centerGX = currentGC * TILE_SIZE + TILE_SIZE / 2;
            const centerGY = currentGR * TILE_SIZE + TILE_SIZE / 2;

            // 移动速度根据模式调节
            const speed =
              ghostState === "EATEN"
                ? EATEN_SPEED
                : ghostState === "FRIGHTENED"
                ? FRIGHTENED_SPEED
                : GHOST_SPEED;

            // 到达格子中心时计算下一步朝向
            let ghostDir = ghost.dir;
            if (Math.abs(ghost.x - centerGX) < speed && Math.abs(ghost.y - centerGY) < speed) {
              ghost.x = centerGX;
              ghost.y = centerGY;

              const target = calculateGhostTarget(
                ghost.id,
                { r: currentGR, c: currentGC },
                pacmanTile,
                pacmanDir,
                blinkyTile,
                ghostState,
                ghost.scatterTarget
              );

              ghostDir = chooseNextGhostDirection(
                { r: currentGR, c: currentGC },
                ghost.dir,
                target,
                newGrid,
                ghostState
              );
            }

            let newGX = ghost.x + (ghostDir === "LEFT" ? -speed : ghostDir === "RIGHT" ? speed : 0);
            let newGY = ghost.y + (ghostDir === "UP" ? -speed : ghostDir === "DOWN" ? speed : 0);

            // 幽灵隧道穿梭
            if (currentGR === TUNNEL_ROW) {
              if (newGX < 0) newGX = MAP_COLS * TILE_SIZE;
              if (newGX > MAP_COLS * TILE_SIZE) newGX = 0;
            }

            return {
              ...ghost,
              x: newGX,
              y: newGY,
              dir: ghostDir,
              state: ghostState
            };
          });

          // 5. 碰撞检测 (Pac-Man vs Ghosts)
          let updatedFloatingTexts = [...floatingTexts];
          let updatedLives = lives;
          let newGameOver = false;

          for (const ghost of updatedGhosts) {
            const dist = Math.hypot(ghost.x - pacmanX, ghost.y - pacmanY);
            if (dist < TILE_SIZE * 0.75) {
              if (ghost.state === "FRIGHTENED") {
                // 吃掉惊吓幽灵！
                ghost.state = "EATEN";
                newChain += 1;
                const bonus = Math.pow(2, newChain) * 100; // 200, 400, 800, 1600
                newScore += bonus;
                ghostEatenScore = bonus;

                updatedFloatingTexts.push({
                  id: floatingId++,
                  text: `+${bonus}`,
                  x: ghost.x,
                  y: ghost.y,
                  color: "#38bdf8",
                  alpha: 1
                });
              } else if (ghost.state === "CHASE" || ghost.state === "SCATTER") {
                // Pac-Man 死亡
                pacmanDied = true;
                updatedLives -= 1;
                if (updatedLives <= 0) {
                  newGameOver = true;
                } else {
                  // 重置 Pac-Man 和幽灵位置
                  pacmanX = PACMAN_SPAWN.c * TILE_SIZE + TILE_SIZE / 2;
                  pacmanY = PACMAN_SPAWN.r * TILE_SIZE + TILE_SIZE / 2;
                  pacmanDir = "LEFT";
                  nextDir = "LEFT";
                }
                break;
              }
            }
          }

          // 6. 通关判定 (吃完所有豆子)
          const won = newDotsRemaining === 0;
          if (won) {
            newScore += 1000;
          }

          // 7. 更新浮动文字
          updatedFloatingTexts = updatedFloatingTexts
            .map((t) => ({ ...t, y: t.y - 0.8, alpha: t.alpha - 0.03 }))
            .filter((t) => t.alpha > 0);

          set({
            grid: newGrid,
            pacmanX,
            pacmanY,
            pacmanDir,
            nextDir,
            mouthAngle: (Math.sin(globalTimer * 0.02) + 1) * 0.2,
            ghosts: updatedGhosts,
            floatingTexts: updatedFloatingTexts,
            score: newScore,
            highScore: Math.max(highScore, newScore),
            lives: updatedLives,
            dotsRemaining: newDotsRemaining,
            frightenedRemaining: newFrightened,
            ghostsEatenChain: newChain,
            isGameOver: newGameOver,
            isWon: won
          });

          return { dotEaten, energizerEaten, ghostEaten: ghostEatenScore, pacmanDied };
        }
      };
    },
    {
      name: "gamespace_pacman_storage",
      partialize: (state) => ({ highScore: state.highScore })
    }
  )
);
