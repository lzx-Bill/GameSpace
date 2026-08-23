import { create } from "zustand";
import { Direction, Position, SnakeGameState } from "../types";
import { snakeApi } from "../api";

interface SnakeGameStore extends SnakeGameState {
  lastMovedDirection: Direction;
  startTime: number | null;
  endReason: string;
  difficulty: string;
  
  initGame: (gridSize: number, difficulty: string) => void;
  updateDirection: (direction: Direction) => void;
  moveSnake: () => void;
  togglePause: () => void;
  resetGame: () => void;
  setGameOver: (reason: string) => void;
  saveGameRecord: () => Promise<void>;
}

const INITIAL_SNAKE: Position[] = [
  { x: 10, y: 10 },
  { x: 9, y: 10 },
  { x: 8, y: 10 }
];

const generateFood = (snake: Position[], gridSize: number): Position => {
  let food: Position;
  do {
    food = {
      x: Math.floor(Math.random() * gridSize),
      y: Math.floor(Math.random() * gridSize)
    };
  } while (snake.some(segment => segment.x === food.x && segment.y === food.y));
  return food;
};

const getSpeedByDifficulty = (difficulty: string): number => {
  switch (difficulty) {
    case "EASY": return 200;
    case "MEDIUM": return 150;
    case "HARD": return 100;
    case "EXPERT": return 70;
    default: return 150;
  }
};

export const useSnakeGameStore = create<SnakeGameStore>((set, get) => ({
  snake: INITIAL_SNAKE,
  food: { x: 15, y: 15 },
  direction: Direction.RIGHT,
  lastMovedDirection: Direction.RIGHT,
  score: 0,
  gameOver: false,
  isPaused: false,
  gridSize: 20,
  speed: 100,
  foodEaten: 0,
  maxCombo: 0,
  currentCombo: 0,
  totalMoves: 0,
  startTime: null,
  endReason: "",
  difficulty: "MEDIUM",

  initGame: (gridSize: number, difficulty: string) => {
    const snake = INITIAL_SNAKE;
    set({
      snake,
      food: generateFood(snake, gridSize),
      direction: Direction.RIGHT,
      lastMovedDirection: Direction.RIGHT,
      score: 0,
      gameOver: false,
      isPaused: false,
      gridSize,
      speed: getSpeedByDifficulty(difficulty),
      foodEaten: 0,
      maxCombo: 0,
      currentCombo: 0,
      totalMoves: 0,
      startTime: Date.now(),
      endReason: "",
      difficulty
    });
  },

  updateDirection: (newDirection: Direction) => {
    const { direction, lastMovedDirection, gameOver, isPaused } = get();
    if (gameOver || isPaused) return;

    // 防止反向移动（以最近一次实际移动方向为基准，避免快速连续按键自撞）
    const opposites = {
      [Direction.UP]: Direction.DOWN,
      [Direction.DOWN]: Direction.UP,
      [Direction.LEFT]: Direction.RIGHT,
      [Direction.RIGHT]: Direction.LEFT
    };

    if (opposites[newDirection] !== lastMovedDirection && opposites[newDirection] !== direction) {
      set({ direction: newDirection });
    }
  },

  moveSnake: () => {
    const { snake, direction, food, gridSize, gameOver, isPaused, score, currentCombo, maxCombo } = get();
    if (gameOver || isPaused) return;

    const head = snake[0];
    let newHead: Position;

    switch (direction) {
      case Direction.UP:
        newHead = { x: head.x, y: head.y - 1 };
        break;
      case Direction.DOWN:
        newHead = { x: head.x, y: head.y + 1 };
        break;
      case Direction.LEFT:
        newHead = { x: head.x - 1, y: head.y };
        break;
      case Direction.RIGHT:
        newHead = { x: head.x + 1, y: head.y };
        break;
    }

    // 检查墙壁碰撞
    if (newHead.x < 0 || newHead.x >= gridSize || newHead.y < 0 || newHead.y >= gridSize) {
      get().setGameOver("WALL_COLLISION");
      return;
    }

    // 检查自身碰撞
    if (snake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
      get().setGameOver("SELF_COLLISION");
      return;
    }

    const newSnake = [newHead, ...snake];

    // 检查是否吃到食物
    if (newHead.x === food.x && newHead.y === food.y) {
      const newCombo = currentCombo + 1;
      const newScore = score + (10 * newCombo);
      
      set({
        snake: newSnake,
        food: generateFood(newSnake, gridSize),
        score: newScore,
        foodEaten: get().foodEaten + 1,
        currentCombo: newCombo,
        maxCombo: Math.max(maxCombo, newCombo),
        totalMoves: get().totalMoves + 1,
        lastMovedDirection: direction
      });
    } else {
      newSnake.pop();
      set({
        snake: newSnake,
        currentCombo: 0,
        totalMoves: get().totalMoves + 1,
        lastMovedDirection: direction
      });
    }
  },

  togglePause: () => {
    set(state => ({ isPaused: !state.isPaused }));
  },

  resetGame: () => {
    const { gridSize, difficulty } = get();
    get().initGame(gridSize, difficulty);
  },

  setGameOver: (reason: string) => {
    set({ gameOver: true, endReason: reason });
    // 自动保存游戏记录
    get().saveGameRecord().catch(err => {
      console.error("Failed to save game record:", err);
    });
  },

  saveGameRecord: async () => {
    const state = get();
    if (!localStorage.getItem("gamespace_token")) return;
    
    // 计算游戏时长（转换为秒）
    const durationMs = state.startTime ? Date.now() - state.startTime : 0;
    const duration = Math.floor(durationMs / 1000); // 转换为秒
    
    // 获取蛇头最终位置
    const finalHeadPosition = state.snake[0] || { x: 0, y: 0 };
    
    try {
      await snakeApi.submitGameRecord({
        score: state.score,
        duration,
        finalLength: state.snake.length,
        foodEaten: state.foodEaten,
        maxCombo: state.maxCombo,
        difficulty: state.difficulty,
        gridSize: state.gridSize,
        finalHeadPosition,
        endReason: state.endReason,
        totalMoves: state.totalMoves
      });
    } catch (error) {
      console.error("Failed to save game record:", error);
      throw error;
    }
  }
}));
