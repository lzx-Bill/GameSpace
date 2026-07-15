export interface Position {
  x: number;
  y: number;
}

export interface Block {
  shape: number[][];
  color: string;
}

export interface TetrisGameState {
  board: (string | null)[][];
  currentPiece: Block | null;
  currentPosition: Position;
  nextPiece: Block;
  heldPiece: Block | null;
  canHold: boolean;
  score: number;
  level: number;
  lines: number;
  gameOver: boolean;
  isPaused: boolean;
  isPlaying: boolean;
  dropSpeed: number;
  totalPieces: number;
  hardDrops: number;
  tSpins: number;
  backToBack: number;
  combo: number;
  maxCombo: number;
  lastSpinWasT: boolean;
}

export enum RotationDirection {
  CLOCKWISE = 1,
  COUNTERCLOCKWISE = -1
}

export enum MoveDirection {
  LEFT = -1,
  RIGHT = 1,
  DOWN = 0
}

export enum Difficulty {
  EASY = "EASY",
  MEDIUM = "MEDIUM",
  HARD = "HARD",
  EXPERT = "EXPERT"
}

export interface TetrisGameRecord {
  id: string;
  userId: string;
  score: number;
  level: number;
  lines: number;
  duration: number;
  playedAt: string;
  totalPieces: number;
  hardDrops: number;
  tSpins: number;
  maxCombo: number;
  difficulty: string;
  boardWidth: number;
  boardHeight: number;
  endReason: string;
}

export interface TetrisGameRequest {
  score: number;
  level: number;
  lines: number;
  duration: number;
  totalPieces: number;
  hardDrops: number;
  tSpins: number;
  maxCombo: number;
  difficulty: string;
  boardWidth: number;
  boardHeight: number;
  endReason: string;
}
