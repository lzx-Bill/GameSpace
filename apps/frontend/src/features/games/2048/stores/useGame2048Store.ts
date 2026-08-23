import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Board4x4 = number[][];
export type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";

export interface Game2048State {
  board: Board4x4;
  score: number;
  highScore: number;
  isGameOver: boolean;
  isWon: boolean;
  isPaused: boolean;
  moves: number;
  maxTile: number;
  startTime: number | null;

  startGame: () => void;
  move: (dir: Direction) => boolean;
  togglePause: () => void;
  resetGame: () => void;
}

function getEmptyBoard(): Board4x4 {
  return [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0]
  ];
}

function getEmptyCells(board: Board4x4): [number, number][] {
  const cells: [number, number][] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (board[r][c] === 0) {
        cells.push([r, c]);
      }
    }
  }
  return cells;
}

function spawnTile(board: Board4x4): Board4x4 {
  const empty = getEmptyCells(board);
  if (empty.length === 0) return board;

  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  const val = Math.random() < 0.9 ? 2 : 4;

  const newBoard = board.map((row) => [...row]);
  newBoard[r][c] = val;
  return newBoard;
}

function checkGameOver(board: Board4x4): boolean {
  if (getEmptyCells(board).length > 0) return false;

  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const val = board[r][c];
      if (c < 3 && val === board[r][c + 1]) return false;
      if (r < 3 && val === board[r + 1][c]) return false;
    }
  }
  return true;
}

function getMaxTile(board: Board4x4): number {
  let max = 0;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (board[r][c] > max) max = board[r][c];
    }
  }
  return max;
}

// 辅助向左滑动单行
function slideRow(row: number[]): { newRow: number[]; scoreGained: number; changed: boolean } {
  const nonZero = row.filter((x) => x !== 0);
  const result: number[] = [];
  let scoreGained = 0;
  let i = 0;

  while (i < nonZero.length) {
    if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
      const merged = nonZero[i] * 2;
      result.push(merged);
      scoreGained += merged;
      i += 2;
    } else {
      result.push(nonZero[i]);
      i += 1;
    }
  }

  while (result.length < 4) {
    result.push(0);
  }

  const changed = row.some((val, idx) => val !== result[idx]);
  return { newRow: result, scoreGained, changed };
}

export const useGame2048Store = create<Game2048State>()(
  persist(
    (set, get) => ({
      board: getEmptyBoard(),
      score: 0,
      highScore: 0,
      isGameOver: false,
      isWon: false,
      isPaused: false,
      moves: 0,
      maxTile: 2,
      startTime: null,

      startGame: () => {
        let board = getEmptyBoard();
        board = spawnTile(board);
        board = spawnTile(board);

        set({
          board,
          score: 0,
          isGameOver: false,
          isWon: false,
          isPaused: false,
          moves: 0,
          maxTile: getMaxTile(board),
          startTime: Date.now()
        });
      },

      togglePause: () => {
        set((state) => ({ isPaused: !state.isPaused }));
      },

      resetGame: () => {
        get().startGame();
      },

      move: (dir: Direction) => {
        const { board, score, highScore, isGameOver, isPaused, moves } = get();
        if (isGameOver || isPaused) return false;

        let workingBoard = board.map((row) => [...row]);
        let totalScoreGained = 0;
        let anyChanged = false;

        if (dir === "LEFT") {
          for (let r = 0; r < 4; r++) {
            const { newRow, scoreGained, changed } = slideRow(workingBoard[r]);
            workingBoard[r] = newRow;
            totalScoreGained += scoreGained;
            if (changed) anyChanged = true;
          }
        } else if (dir === "RIGHT") {
          for (let r = 0; r < 4; r++) {
            const reversed = [...workingBoard[r]].reverse();
            const { newRow, scoreGained, changed } = slideRow(reversed);
            workingBoard[r] = newRow.reverse();
            totalScoreGained += scoreGained;
            if (changed) anyChanged = true;
          }
        } else if (dir === "UP") {
          for (let c = 0; c < 4; c++) {
            const col = [workingBoard[0][c], workingBoard[1][c], workingBoard[2][c], workingBoard[3][c]];
            const { newRow, scoreGained, changed } = slideRow(col);
            for (let r = 0; r < 4; r++) workingBoard[r][c] = newRow[r];
            totalScoreGained += scoreGained;
            if (changed) anyChanged = true;
          }
        } else if (dir === "DOWN") {
          for (let c = 0; c < 4; c++) {
            const col = [workingBoard[3][c], workingBoard[2][c], workingBoard[1][c], workingBoard[0][c]];
            const { newRow, scoreGained, changed } = slideRow(col);
            const normal = newRow.reverse();
            for (let r = 0; r < 4; r++) workingBoard[r][c] = normal[r];
            totalScoreGained += scoreGained;
            if (changed) anyChanged = true;
          }
        }

        if (!anyChanged) return false;

        // 生成新方块
        const newBoardWithSpawn = spawnTile(workingBoard);
        const newScore = score + totalScoreGained;
        const newHighScore = Math.max(highScore, newScore);
        const newMaxTile = getMaxTile(newBoardWithSpawn);
        const over = checkGameOver(newBoardWithSpawn);
        const won = newMaxTile >= 2048;

        set({
          board: newBoardWithSpawn,
          score: newScore,
          highScore: newHighScore,
          moves: moves + 1,
          maxTile: newMaxTile,
          isGameOver: over,
          isWon: won
        });

        return true;
      }
    }),
    {
      name: "gamespace_2048_storage",
      partialize: (state) => ({ highScore: state.highScore })
    }
  )
);
