export interface Position {
  x: number;
  y: number;
}

export interface SnakeGameState {
  snake: Position[];
  food: Position;
  direction: Direction;
  score: number;
  gameOver: boolean;
  isPaused: boolean;
  gridSize: number;
  speed: number;
  foodEaten: number;
  maxCombo: number;
  currentCombo: number;
  totalMoves: number;
}

export enum Direction {
  UP = "UP",
  DOWN = "DOWN",
  LEFT = "LEFT",
  RIGHT = "RIGHT"
}

export enum Difficulty {
  EASY = "EASY",
  MEDIUM = "MEDIUM",
  HARD = "HARD",
  EXPERT = "EXPERT"
}

export interface SnakeGameRecord {
  id: string;
  userId: string;
  score: number;
  duration: number;
  playedAt: string;
  finalLength: number;
  foodEaten: number;
  maxCombo: number;
  difficulty: string;
  gridSize: number;
  finalHeadPosition: Position;
  endReason: string;
  totalMoves: number;
}

export interface SnakeGameRequest {
  score: number;
  duration: number;
  finalLength: number;
  foodEaten: number;
  maxCombo: number;
  difficulty: string;
  gridSize: number;
  finalHeadPosition: Position;
  endReason: string;
  totalMoves: number;
}
