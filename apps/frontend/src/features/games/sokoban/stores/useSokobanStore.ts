import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SOKOBAN_LEVELS, SokobanLevelData } from "../data/levels";

export type CellType = "WALL" | "FLOOR" | "TARGET";
export type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";

export interface Position {
  r: number;
  c: number;
}

export interface SokobanGridCell {
  type: CellType;
  hasBox: boolean;
}

export interface SokobanHistoryStep {
  playerPos: Position;
  playerDir: Direction;
  boxes: Position[];
  moves: number;
  pushes: number;
}

export interface SokobanState {
  currentLevelIndex: number;
  unlockedLevel: number;
  levelStars: Record<number, number>; // levelIndex -> stars (1-3)
  playerPos: Position;
  playerDir: Direction;
  boardWidth: number;
  boardHeight: number;
  staticGrid: CellType[][]; // WALL, FLOOR, TARGET
  boxes: Position[];
  moves: number;
  pushes: number;
  history: SokobanHistoryStep[];
  isLevelCompleted: boolean;
  score: number;
  highScore: number;
  isGameOver: boolean;
  isPaused: boolean;
  startTime: number | null;

  loadLevel: (levelIndex: number) => void;
  move: (dir: Direction) => boolean;
  undo: () => void;
  resetLevel: () => void;
  nextLevel: () => void;
  togglePause: () => void;
}

function parseLevel(levelData: SokobanLevelData) {
  const map = levelData.map;
  const boardHeight = map.length;
  let boardWidth = 0;
  for (const row of map) {
    if (row.length > boardWidth) boardWidth = row.length;
  }

  const staticGrid: CellType[][] = Array.from({ length: boardHeight }, () =>
    Array(boardWidth).fill("FLOOR")
  );
  let playerPos: Position = { r: 0, c: 0 };
  const boxes: Position[] = [];

  for (let r = 0; r < boardHeight; r++) {
    const line = map[r];
    for (let c = 0; c < boardWidth; c++) {
      const char = c < line.length ? line[c] : " ";
      if (char === "#") {
        staticGrid[r][c] = "WALL";
      } else if (char === ".") {
        staticGrid[r][c] = "TARGET";
      } else if (char === "$") {
        staticGrid[r][c] = "FLOOR";
        boxes.push({ r, c });
      } else if (char === "*") {
        staticGrid[r][c] = "TARGET";
        boxes.push({ r, c });
      } else if (char === "@") {
        staticGrid[r][c] = "FLOOR";
        playerPos = { r, c };
      } else if (char === "+") {
        staticGrid[r][c] = "TARGET";
        playerPos = { r, c };
      } else {
        staticGrid[r][c] = "FLOOR";
      }
    }
  }

  return { boardWidth, boardHeight, staticGrid, playerPos, boxes };
}

export const useSokobanStore = create<SokobanState>()(
  persist(
    (set, get) => {
      const initialLevelData = parseLevel(SOKOBAN_LEVELS[0]);

      return {
        currentLevelIndex: 0,
        unlockedLevel: 0,
        levelStars: {},
        playerPos: initialLevelData.playerPos,
        playerDir: "DOWN",
        boardWidth: initialLevelData.boardWidth,
        boardHeight: initialLevelData.boardHeight,
        staticGrid: initialLevelData.staticGrid,
        boxes: initialLevelData.boxes,
        moves: 0,
        pushes: 0,
        history: [],
        isLevelCompleted: false,
        score: 0,
        highScore: 0,
        isGameOver: false,
        isPaused: false,
        startTime: null,

        loadLevel: (levelIndex: number) => {
          const index = Math.max(0, Math.min(SOKOBAN_LEVELS.length - 1, levelIndex));
          const levelData = parseLevel(SOKOBAN_LEVELS[index]);

          set({
            currentLevelIndex: index,
            playerPos: levelData.playerPos,
            playerDir: "DOWN",
            boardWidth: levelData.boardWidth,
            boardHeight: levelData.boardHeight,
            staticGrid: levelData.staticGrid,
            boxes: levelData.boxes,
            moves: 0,
            pushes: 0,
            history: [],
            isLevelCompleted: false,
            isGameOver: false,
            isPaused: false,
            startTime: Date.now()
          });
        },

        resetLevel: () => {
          get().loadLevel(get().currentLevelIndex);
        },

        nextLevel: () => {
          const { currentLevelIndex } = get();
          if (currentLevelIndex < SOKOBAN_LEVELS.length - 1) {
            get().loadLevel(currentLevelIndex + 1);
          }
        },

        undo: () => {
          const { history, isLevelCompleted, isPaused } = get();
          if (isLevelCompleted || isPaused || history.length === 0) return;

          const previous = history[history.length - 1];
          set({
            playerPos: previous.playerPos,
            playerDir: previous.playerDir,
            boxes: previous.boxes,
            moves: previous.moves,
            pushes: previous.pushes,
            history: history.slice(0, -1)
          });
        },

        togglePause: () => {
          set((state) => ({ isPaused: !state.isPaused }));
        },

        move: (dir: Direction) => {
          const state = get();
          if (state.isLevelCompleted || state.isGameOver || state.isPaused) return false;

          const { playerPos, staticGrid, boxes, moves, pushes, history, boardWidth, boardHeight, currentLevelIndex } = state;
          const dr = dir === "UP" ? -1 : dir === "DOWN" ? 1 : 0;
          const dc = dir === "LEFT" ? -1 : dir === "RIGHT" ? 1 : 0;

          const nextR = playerPos.r + dr;
          const nextC = playerPos.c + dc;

          // 边界检查
          if (nextR < 0 || nextR >= boardHeight || nextC < 0 || nextC >= boardWidth) return false;

          // 墙体碰撞
          if (staticGrid[nextR][nextC] === "WALL") return false;

          // 检查目标格子是否有箱子
          const boxIndex = boxes.findIndex((b) => b.r === nextR && b.c === nextC);
          let newBoxes = boxes.map((b) => ({ ...b }));
          let isPush = false;

          if (boxIndex !== -1) {
            // 箱子前方目标格
            const boxNextR = nextR + dr;
            const boxNextC = nextC + dc;

            // 箱子前方超出边界或为墙体
            if (
              boxNextR < 0 ||
              boxNextR >= boardHeight ||
              boxNextC < 0 ||
              boxNextC >= boardWidth ||
              staticGrid[boxNextR][boxNextC] === "WALL"
            ) {
              return false;
            }

            // 箱子前方已有另一个箱子 (不能同时推两个箱子)
            if (boxes.some((b) => b.r === boxNextR && b.c === boxNextC)) {
              return false;
            }

            // 推动箱子
            newBoxes[boxIndex] = { r: boxNextR, c: boxNextC };
            isPush = true;
          }

          // 保存历史快照
          const snapshot: SokobanHistoryStep = {
            playerPos,
            playerDir: state.playerDir,
            boxes: boxes.map((b) => ({ ...b })),
            moves,
            pushes
          };

          const newMoves = moves + 1;
          const newPushes = isPush ? pushes + 1 : pushes;
          const newPlayerPos = { r: nextR, c: nextC };

          // 检查是否所有箱子均归位 (放在 TARGET 上)
          const allCompleted = newBoxes.every(
            (b) => staticGrid[b.r][b.c] === "TARGET"
          );

          let stars = 1;
          let calculatedScore = state.score;
          let newUnlocked = state.unlockedLevel;
          let newLevelStars = { ...state.levelStars };

          if (allCompleted) {
            const levelData = SOKOBAN_LEVELS[currentLevelIndex];
            if (newMoves <= levelData.minMoves3Stars) {
              stars = 3;
            } else if (newMoves <= levelData.minMoves2Stars) {
              stars = 2;
            } else {
              stars = 1;
            }

            const levelBaseScore = (currentLevelIndex + 1) * 1000;
            const efficiencyBonus = Math.max(100, 1000 - newMoves * 15 - newPushes * 20);
            const levelScore = levelBaseScore + efficiencyBonus + stars * 300;
            calculatedScore += levelScore;

            newUnlocked = Math.max(newUnlocked, currentLevelIndex + 1);
            newLevelStars[currentLevelIndex] = Math.max(newLevelStars[currentLevelIndex] || 0, stars);
          }

          set({
            playerPos: newPlayerPos,
            playerDir: dir,
            boxes: newBoxes,
            moves: newMoves,
            pushes: newPushes,
            history: [...history, snapshot],
            isLevelCompleted: allCompleted,
            score: calculatedScore,
            highScore: Math.max(state.highScore, calculatedScore),
            unlockedLevel: newUnlocked,
            levelStars: newLevelStars
          });

          return true;
        }
      };
    },
    {
      name: "gamespace_sokoban_storage",
      partialize: (state) => ({
        highScore: state.highScore,
        unlockedLevel: state.unlockedLevel,
        levelStars: state.levelStars
      })
    }
  )
);
