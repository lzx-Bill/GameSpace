import { create } from "zustand";
import { persist } from "zustand/middleware";
import { TetrisGameState, Block, Position, Difficulty } from "../types";

const BOARD_WIDTH = 10;
const BOARD_HEIGHT = 20;

const PIECES: Record<string, Block> = {
  I: {
    shape: [[1, 1, 1, 1]],
    color: "#00ffff"
  },
  O: {
    shape: [[1, 1], [1, 1]],
    color: "#ffff00"
  },
  T: {
    shape: [[0, 1, 0], [1, 1, 1]],
    color: "#ff00ff"
  },
  S: {
    shape: [[0, 1, 1], [1, 1, 0]],
    color: "#00ff00"
  },
  Z: {
    shape: [[1, 1, 0], [0, 1, 1]],
    color: "#ff0000"
  },
  J: {
    shape: [[1, 0, 0], [1, 1, 1]],
    color: "#0000ff"
  },
  L: {
    shape: [[0, 0, 1], [1, 1, 1]],
    color: "#ffa500"
  }
};

const getEmptyBoard = (): (string | null)[][] => {
  return Array(BOARD_HEIGHT).fill(null).map(() => Array(BOARD_WIDTH).fill(null));
};

const getRandomPiece = (): Block => {
  const pieces = Object.keys(PIECES);
  const randomPiece = pieces[Math.floor(Math.random() * pieces.length)];
  return PIECES[randomPiece];
};

const rotatePiece = (piece: Block): Block => {
  const rows = piece.shape.length;
  const cols = piece.shape[0].length;
  const rotated = Array(cols).fill(null).map(() => Array(rows).fill(0));

  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      rotated[j][rows - 1 - i] = piece.shape[i][j];
    }
  }

  return { ...piece, shape: rotated };
};

const isValidPosition = (board: (string | null)[][], piece: Block, position: Position): boolean => {
  for (let y = 0; y < piece.shape.length; y++) {
    for (let x = 0; x < piece.shape[y].length; x++) {
      if (piece.shape[y][x]) {
        const newX = position.x + x;
        const newY = position.y + y;

        if (newX < 0 || newX >= BOARD_WIDTH || newY >= BOARD_HEIGHT) {
          return false;
        }

        if (newY >= 0 && board[newY][newX]) {
          return false;
        }
      }
    }
  }
  return true;
};

const mergePieceToBoard = (board: (string | null)[][], piece: Block, position: Position): (string | null)[][] => {
  const newBoard = board.map(row => [...row]);

  for (let y = 0; y < piece.shape.length; y++) {
    for (let x = 0; x < piece.shape[y].length; x++) {
      if (piece.shape[y][x]) {
        const boardY = position.y + y;
        const boardX = position.x + x;
        if (boardY >= 0) {
          newBoard[boardY][boardX] = piece.color;
        }
      }
    }
  }

  return newBoard;
};

const clearLines = (board: (string | null)[][]): { newBoard: (string | null)[][]; linesCleared: number } => {
  const newBoard = board.filter(row => row.some(cell => !cell));
  const linesCleared = BOARD_HEIGHT - newBoard.length;

  while (newBoard.length < BOARD_HEIGHT) {
    newBoard.unshift(Array(BOARD_WIDTH).fill(null));
  }

  return { newBoard, linesCleared };
};

interface TetrisGameStore extends TetrisGameState {
  startGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  movePiece: (direction: number) => void;
  rotatePiece: () => void;
  softDrop: () => void;
  hardDrop: () => void;
  holdPiece: () => void;
  lockPiece: (dropDistance?: number) => void;
  updateGame: () => void;
  resetGame: () => void;
  setDifficulty: (difficulty: Difficulty) => void;
}

export const useTetrisGameStore = create<TetrisGameStore>()(
  persist(
    (set, get) => ({
      board: getEmptyBoard(),
      currentPiece: null,
      currentPosition: { x: 0, y: 0 },
      nextPiece: getRandomPiece(),
      heldPiece: null,
      canHold: true,
      score: 0,
      level: 1,
      lines: 0,
      gameOver: false,
      isPaused: false,
      isPlaying: false,
      dropSpeed: 1000,
      totalPieces: 0,
      hardDrops: 0,
      tSpins: 0,
      backToBack: 0,
      combo: 0,
      maxCombo: 0,
      lastSpinWasT: false,

      startGame: () => {
        const newPiece = getRandomPiece();
        const position = { x: Math.floor((BOARD_WIDTH - newPiece.shape[0].length) / 2), y: 0 };

        set({
          board: getEmptyBoard(),
          currentPiece: newPiece,
          currentPosition: position,
          nextPiece: getRandomPiece(),
          heldPiece: null,
          canHold: true,
          score: 0,
          level: 1,
          lines: 0,
          gameOver: false,
          isPaused: false,
          isPlaying: true,
          dropSpeed: 1000,
          totalPieces: 0,
          hardDrops: 0,
          tSpins: 0,
          backToBack: 0,
          combo: 0,
          maxCombo: 0,
          lastSpinWasT: false
        });
      },

      pauseGame: () => set({ isPaused: true }),

      resumeGame: () => set({ isPaused: false }),

      movePiece: (direction: number) => {
        const state = get();
        if (!state.currentPiece || state.gameOver || state.isPaused || !state.isPlaying) return;

        const newPosition = {
          x: state.currentPosition.x + direction,
          y: state.currentPosition.y
        };

        if (isValidPosition(state.board, state.currentPiece, newPosition)) {
          set({ currentPosition: newPosition });
        }
      },

      rotatePiece: () => {
        const state = get();
        if (!state.currentPiece || state.gameOver || state.isPaused || !state.isPlaying) return;

        const rotatedPiece = rotatePiece(state.currentPiece);

        if (isValidPosition(state.board, rotatedPiece, state.currentPosition)) {
          const isTPiece = state.currentPiece.color === PIECES.T.color;
          const wasTPiece = rotatedPiece.color === PIECES.T.color;

          set({
            currentPiece: rotatedPiece,
            lastSpinWasT: isTPiece && wasTPiece
          });
        }
      },

      softDrop: () => {
        const state = get();
        if (!state.currentPiece || state.gameOver || state.isPaused || !state.isPlaying) return;

        const newPosition = {
          x: state.currentPosition.x,
          y: state.currentPosition.y + 1
        };

        if (isValidPosition(state.board, state.currentPiece, newPosition)) {
          set({ currentPosition: newPosition });
        } else {
          get().lockPiece();
        }
      },

      hardDrop: () => {
        const state = get();
        if (!state.currentPiece || state.gameOver || state.isPaused || !state.isPlaying) return;

        let dropDistance = 0;
        let newPosition = { ...state.currentPosition };

        while (true) {
          const testPosition = {
            x: newPosition.x,
            y: newPosition.y + 1
          };

          if (isValidPosition(state.board, state.currentPiece, testPosition)) {
            newPosition = testPosition;
            dropDistance++;
          } else {
            break;
          }
        }

        set({ currentPosition: newPosition });
        get().lockPiece(dropDistance);
      },

      lockPiece: (dropDistance) => {
        const state = get();
        if (!state.currentPiece) return;

        const newBoard = mergePieceToBoard(state.board, state.currentPiece, state.currentPosition);
        const { newBoard: finalBoard, linesCleared } = clearLines(newBoard);

        const pointsPerLine = [0, 100, 300, 500, 800];
        const linePoints = pointsPerLine[linesCleared] * state.level;

        let tSpinBonus = 0;
        if (state.lastSpinWasT && linesCleared > 0) {
          tSpinBonus = linesCleared === 1 ? 400 : linesCleared === 2 ? 800 : 1600;
          tSpinBonus *= state.level;
        }

        const isBackToBack = linesCleared >= 4 || (state.lastSpinWasT && linesCleared > 0);
        const backToBackBonus = isBackToBack && state.backToBack > 0 ? Math.floor((linePoints + tSpinBonus) * 0.5) : 0;

        const comboBonus = state.combo > 0 ? state.combo * 50 * state.level : 0;

        const totalPoints = linePoints + (dropDistance ?? 0) * 2 + tSpinBonus + backToBackBonus + comboBonus;
        const hardDrops = state.hardDrops + (dropDistance === undefined ? 0 : 1);

        const newCombo = linesCleared > 0 ? state.combo + 1 : 0;
        const newBackToBack = isBackToBack ? state.backToBack + 1 : 0;
        const newLevel = Math.floor((state.lines + linesCleared) / 10) + 1;
        const newDropSpeed = Math.max(100, 1000 - (newLevel - 1) * 100);

        const nextPiece = state.nextPiece;
        const nextPosition = {
          x: Math.floor((BOARD_WIDTH - nextPiece.shape[0].length) / 2),
          y: 0
        };

        if (!isValidPosition(finalBoard, nextPiece, nextPosition)) {
          set({
            board: finalBoard,
            gameOver: true,
            isPlaying: false,
            score: state.score + totalPoints,
            lines: state.lines + linesCleared,
            level: newLevel,
            combo: newCombo,
            maxCombo: Math.max(state.maxCombo, newCombo),
            backToBack: newBackToBack,
            hardDrops,
            tSpins: state.tSpins + (state.lastSpinWasT && linesCleared > 0 ? 1 : 0)
          });
          return;
        }

        set({
          board: finalBoard,
          currentPiece: nextPiece,
          currentPosition: nextPosition,
          nextPiece: getRandomPiece(),
          score: state.score + totalPoints,
          lines: state.lines + linesCleared,
          level: newLevel,
          dropSpeed: newDropSpeed,
          combo: newCombo,
          maxCombo: Math.max(state.maxCombo, newCombo),
          backToBack: newBackToBack,
          hardDrops,
          tSpins: state.tSpins + (state.lastSpinWasT && linesCleared > 0 ? 1 : 0),
          totalPieces: state.totalPieces + 1,
          canHold: true,
          lastSpinWasT: false
        });
      },

      holdPiece: () => {
        const state = get();
        if (!state.canHold || !state.currentPiece) return;

        if (state.heldPiece) {
          const temp = state.heldPiece;
          const position = {
            x: Math.floor((BOARD_WIDTH - temp.shape[0].length) / 2),
            y: 0
          };

          set({
            heldPiece: state.currentPiece,
            currentPiece: temp,
            currentPosition: position,
            canHold: false
          });
        } else {
          const position = {
            x: Math.floor((BOARD_WIDTH - state.nextPiece.shape[0].length) / 2),
            y: 0
          };

          set({
            heldPiece: state.currentPiece,
            currentPiece: state.nextPiece,
            currentPosition: position,
            nextPiece: getRandomPiece(),
            canHold: false
          });
        }
      },

      updateGame: () => {
        const state = get();
        if (!state.isPlaying || state.isPaused || state.gameOver) return;

        get().softDrop();
      },

      resetGame: () => {
        set({
          board: getEmptyBoard(),
          currentPiece: null,
          currentPosition: { x: 0, y: 0 },
          nextPiece: getRandomPiece(),
          heldPiece: null,
          canHold: true,
          score: 0,
          level: 1,
          lines: 0,
          gameOver: false,
          isPaused: false,
          isPlaying: false,
          dropSpeed: 1000,
          totalPieces: 0,
          hardDrops: 0,
          tSpins: 0,
          backToBack: 0,
          combo: 0,
          maxCombo: 0,
          lastSpinWasT: false
        });
      },

      setDifficulty: (difficulty: Difficulty) => {
        const dropSpeed = difficulty === Difficulty.EASY ? 1500 :
                         difficulty === Difficulty.MEDIUM ? 1000 :
                         difficulty === Difficulty.HARD ? 700 : 500;
        set({ dropSpeed });
      }
    }),
    {
      name: "tetris-game-storage"
    }
  )
);

let gameLoop: ReturnType<typeof setInterval> | null = null;

export const startGameLoop = () => {
  if (gameLoop) return;

  gameLoop = setInterval(() => {
    useTetrisGameStore.getState().updateGame();
  }, useTetrisGameStore.getState().dropSpeed);
};

export const stopGameLoop = () => {
  if (gameLoop) {
    clearInterval(gameLoop);
    gameLoop = null;
  }
};

export const updateGameLoopSpeed = (speed: number) => {
  stopGameLoop();
  gameLoop = setInterval(() => {
    useTetrisGameStore.getState().updateGame();
  }, speed);
};
