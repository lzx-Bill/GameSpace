import { create } from "zustand";

export interface Game2048State {
  score: number;
  highScore: number;
  isGameOver: boolean;
  isPaused: boolean;
  moves: number;
  startTime: number | null;
  
  startGame: () => void;
  togglePause: () => void;
  resetGame: () => void;
  addScore: (points: number) => void;
  setGameOver: () => void;
}

export const useGame2048Store = create<Game2048State>((set, get) => ({
  score: 0,
  highScore: 0,
  isGameOver: false,
  isPaused: false,
  moves: 0,
  startTime: null,

  startGame: () => {
    set({
      score: 0,
      isGameOver: false,
      isPaused: false,
      moves: 0,
      startTime: Date.now()
    });
  },

  togglePause: () => set(state => ({ isPaused: !state.isPaused })),

  resetGame: () => get().startGame(),

  addScore: (points: number) => {
    const { score, highScore } = get();
    const newScore = score + points;
    set({
      score: newScore,
      highScore: Math.max(highScore, newScore),
      moves: get().moves + 1
    });
  },

  setGameOver: () => set({ isGameOver: true })
}));
