import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  generateSudoku,
  Grid9x9,
  SudokuDifficulty
} from "../utils/sudokuGenerator";

export interface BoardHistoryStep {
  board: Grid9x9;
  notes: number[][][];
  selectedCell: [number, number] | null;
}

export interface SudokuState {
  difficulty: SudokuDifficulty;
  puzzle: Grid9x9;
  solution: Grid9x9;
  board: Grid9x9;
  notes: number[][][]; // 9x9 各格子的候选数数组 (1-9)
  selectedCell: [number, number] | null;
  isNoteMode: boolean;
  mistakes: number;
  maxMistakes: number;
  hintsRemaining: number;
  history: BoardHistoryStep[];
  score: number;
  highScore: number;
  isGameOver: boolean;
  isCompleted: boolean;
  isPaused: boolean;
  startTime: number | null;
  elapsedSeconds: number;

  startNewGame: (diff?: SudokuDifficulty) => void;
  selectCell: (row: number, col: number) => void;
  inputNumber: (num: number) => void;
  deleteCell: () => void;
  toggleNoteMode: () => void;
  useHint: () => void;
  undo: () => void;
  togglePause: () => void;
  tickTimer: () => void;
}

function createEmptyNotes(): number[][][] {
  return Array.from({ length: 9 }, () =>
    Array.from({ length: 9 }, () => [])
  );
}

export const useSudokuStore = create<SudokuState>()(
  persist(
    (set, get) => ({
      difficulty: "MEDIUM",
      puzzle: Array.from({ length: 9 }, () => Array(9).fill(0)),
      solution: Array.from({ length: 9 }, () => Array(9).fill(0)),
      board: Array.from({ length: 9 }, () => Array(9).fill(0)),
      notes: createEmptyNotes(),
      selectedCell: [0, 0],
      isNoteMode: false,
      mistakes: 0,
      maxMistakes: 3,
      hintsRemaining: 3,
      history: [],
      score: 0,
      highScore: 0,
      isGameOver: false,
      isCompleted: false,
      isPaused: false,
      startTime: null,
      elapsedSeconds: 0,

      startNewGame: (diff) => {
        const difficulty = diff || get().difficulty;
        const { puzzle, solution } = generateSudoku(difficulty);
        const board = puzzle.map((row) => [...row]);

        set({
          difficulty,
          puzzle,
          solution,
          board,
          notes: createEmptyNotes(),
          selectedCell: [4, 4],
          isNoteMode: false,
          mistakes: 0,
          hintsRemaining: 3,
          history: [],
          score: 0,
          isGameOver: false,
          isCompleted: false,
          isPaused: false,
          startTime: Date.now(),
          elapsedSeconds: 0
        });
      },

      selectCell: (row, col) => {
        if (row >= 0 && row < 9 && col >= 0 && col < 9) {
          set({ selectedCell: [row, col] });
        }
      },

      toggleNoteMode: () => {
        set((state) => ({ isNoteMode: !state.isNoteMode }));
      },

      undo: () => {
        const { history, isGameOver, isCompleted, isPaused } = get();
        if (isGameOver || isCompleted || isPaused || history.length === 0) return;

        const previous = history[history.length - 1];
        set({
          board: previous.board,
          notes: previous.notes,
          selectedCell: previous.selectedCell,
          history: history.slice(0, -1)
        });
      },

      inputNumber: (num) => {
        const {
          board,
          puzzle,
          solution,
          notes,
          selectedCell,
          isNoteMode,
          mistakes,
          maxMistakes,
          history,
          isGameOver,
          isCompleted,
          isPaused,
          difficulty,
          elapsedSeconds,
          highScore
        } = get();

        if (isGameOver || isCompleted || isPaused || !selectedCell) return;
        const [r, c] = selectedCell;

        // 初始题目固定的格子不可修改
        if (puzzle[r][c] !== 0) return;

        // 保存历史用于撤销
        const currentSnapshot: BoardHistoryStep = {
          board: board.map((row) => [...row]),
          notes: notes.map((row) => row.map((cell) => [...cell])),
          selectedCell
        };

        if (isNoteMode) {
          // 笔记草稿模式：在当前格子的候选数中切换数字
          const currentCellNotes = notes[r][c];
          const newNotes = notes.map((row) => row.map((cell) => [...cell]));
          if (currentCellNotes.includes(num)) {
            newNotes[r][c] = currentCellNotes.filter((n) => n !== num);
          } else {
            newNotes[r][c] = [...currentCellNotes, num].sort();
          }

          set({
            notes: newNotes,
            history: [...history, currentSnapshot]
          });
          return;
        }

        // 正式填入数字
        const isCorrect = solution[r][c] === num;
        let newMistakes = mistakes;
        let newGameOver = false;

        const newBoard = board.map((row) => [...row]);
        newBoard[r][c] = num;

        // 填入后自动清空当前格的候选数，以及相关行/列/宫的相同候选数
        const newNotes = notes.map((row) => row.map((cell) => [...cell]));
        newNotes[r][c] = [];
        if (isCorrect) {
          const startR = Math.floor(r / 3) * 3;
          const startC = Math.floor(c / 3) * 3;
          for (let i = 0; i < 9; i++) {
            newNotes[r][i] = newNotes[r][i].filter((n) => n !== num);
            newNotes[i][c] = newNotes[i][c].filter((n) => n !== num);
          }
          for (let rr = 0; rr < 3; rr++) {
            for (let cc = 0; cc < 3; cc++) {
              newNotes[startR + rr][startC + cc] = newNotes[startR + rr][startC + cc].filter((n) => n !== num);
            }
          }
        } else {
          newMistakes += 1;
          if (newMistakes >= maxMistakes) {
            newGameOver = true;
          }
        }

        // 检查是否全盘填满且正确通关
        let completed = false;
        if (!newGameOver) {
          const allFilled = newBoard.every((row, ri) =>
            row.every((val, ci) => val === solution[ri][ci])
          );
          if (allFilled) completed = true;
        }

        let calculatedScore = 0;
        if (completed) {
          const baseScores: Record<SudokuDifficulty, number> = {
            EASY: 2000,
            MEDIUM: 3500,
            HARD: 5000,
            EXPERT: 7000
          };
          const base = baseScores[difficulty];
          const timePenalty = Math.min(1500, elapsedSeconds * 2);
          const mistakePenalty = newMistakes * 150;
          calculatedScore = Math.max(500, base - timePenalty - mistakePenalty);
        }

        set({
          board: newBoard,
          notes: newNotes,
          mistakes: newMistakes,
          isGameOver: newGameOver,
          isCompleted: completed,
          score: calculatedScore,
          highScore: Math.max(highScore, calculatedScore),
          history: [...history, currentSnapshot]
        });
      },

      deleteCell: () => {
        const { board, puzzle, notes, selectedCell, history, isGameOver, isCompleted, isPaused } = get();
        if (isGameOver || isCompleted || isPaused || !selectedCell) return;
        const [r, c] = selectedCell;

        if (puzzle[r][c] !== 0) return;
        if (board[r][c] === 0 && notes[r][c].length === 0) return;

        const currentSnapshot: BoardHistoryStep = {
          board: board.map((row) => [...row]),
          notes: notes.map((row) => row.map((cell) => [...cell])),
          selectedCell
        };

        const newBoard = board.map((row) => [...row]);
        newBoard[r][c] = 0;

        const newNotes = notes.map((row) => row.map((cell) => [...cell]));
        newNotes[r][c] = [];

        set({
          board: newBoard,
          notes: newNotes,
          history: [...history, currentSnapshot]
        });
      },

      useHint: () => {
        const {
          board,
          puzzle,
          solution,
          selectedCell,
          hintsRemaining,
          isGameOver,
          isCompleted,
          isPaused
        } = get();

        if (isGameOver || isCompleted || isPaused || hintsRemaining <= 0 || !selectedCell) return;
        const [r, c] = selectedCell;

        if (puzzle[r][c] !== 0 || board[r][c] === solution[r][c]) return;

        const newBoard = board.map((row) => [...row]);
        newBoard[r][c] = solution[r][c];

        // 检查通关
        const completed = newBoard.every((row, ri) =>
          row.every((val, ci) => val === solution[ri][ci])
        );

        set((state) => ({
          board: newBoard,
          hintsRemaining: state.hintsRemaining - 1,
          isCompleted: completed
        }));
      },

      togglePause: () => {
        set((state) => ({ isPaused: !state.isPaused }));
      },

      tickTimer: () => {
        const { isGameOver, isCompleted, isPaused } = get();
        if (!isGameOver && !isCompleted && !isPaused) {
          set((state) => ({ elapsedSeconds: state.elapsedSeconds + 1 }));
        }
      }
    }),
    {
      name: "gamespace_sudoku_storage",
      partialize: (state) => ({ highScore: state.highScore })
    }
  )
);
