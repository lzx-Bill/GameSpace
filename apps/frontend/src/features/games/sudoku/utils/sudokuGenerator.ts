export type SudokuDifficulty = "EASY" | "MEDIUM" | "HARD" | "EXPERT";
export type Grid9x9 = number[][];

export interface SudokuPuzzle {
  puzzle: Grid9x9;
  solution: Grid9x9;
  difficulty: SudokuDifficulty;
}

// 检查数字在行、列、3x3 宫内是否合法
export function isValidPlacement(
  grid: Grid9x9,
  row: number,
  col: number,
  num: number
): boolean {
  for (let c = 0; c < 9; c++) {
    if (grid[row][c] === num) return false;
  }
  for (let r = 0; r < 9; r++) {
    if (grid[r][col] === num) return false;
  }
  const startRow = Math.floor(row / 3) * 3;
  const startCol = Math.floor(col / 3) * 3;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (grid[startRow + r][startCol + c] === num) return false;
    }
  }
  return true;
}

// 随机打乱数组 (Fisher-Yates)
function shuffle<T>(arr: T[]): T[] {
  const res = [...arr];
  for (let i = res.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [res[i], res[j]] = [res[j], res[i]];
  }
  return res;
}

// 回溯求解数独并生成完整终盘
export function solveSudoku(grid: Grid9x9): boolean {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (grid[r][c] === 0) {
        const nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
        for (const num of nums) {
          if (isValidPlacement(grid, r, c, num)) {
            grid[r][c] = num;
            if (solveSudoku(grid)) return true;
            grid[r][c] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

// 统计数独解的数量（限制最多查 2 个解以保证唯一解判定速度）
function countSolutions(grid: Grid9x9, count = { val: 0 }): number {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (grid[r][c] === 0) {
        for (let num = 1; num <= 9; num++) {
          if (isValidPlacement(grid, r, c, num)) {
            grid[r][c] = num;
            countSolutions(grid, count);
            grid[r][c] = 0;
            if (count.val >= 2) return count.val;
          }
        }
        return count.val;
      }
    }
  }
  count.val++;
  return count.val;
}

// 根据难度生成数独谜题
export function generateSudoku(difficulty: SudokuDifficulty = "MEDIUM"): SudokuPuzzle {
  // 1. 创建空棋盘并填出完整有效终盘
  const completeGrid: Grid9x9 = Array.from({ length: 9 }, () => Array(9).fill(0));
  solveSudoku(completeGrid);

  // 保存标准答案
  const solution: Grid9x9 = completeGrid.map((row) => [...row]);
  const puzzle: Grid9x9 = completeGrid.map((row) => [...row]);

  // 2. 根据难度确定挖空数量
  const removalTargets: Record<SudokuDifficulty, number> = {
    EASY: 34,
    MEDIUM: 44,
    HARD: 52,
    EXPERT: 56
  };

  const targetRemovals = removalTargets[difficulty];

  // 随机挖空坐标列表
  const cells: [number, number][] = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      cells.push([r, c]);
    }
  }
  const shuffledCells = shuffle(cells);

  let removedCount = 0;
  for (const [r, c] of shuffledCells) {
    if (removedCount >= targetRemovals) break;

    const backup = puzzle[r][c];
    puzzle[r][c] = 0;

    // 验证挖空后是否依然保持唯一解
    const copy = puzzle.map((row) => [...row]);
    if (countSolutions(copy, { val: 0 }) !== 1) {
      puzzle[r][c] = backup; // 恢复
    } else {
      removedCount++;
    }
  }

  return { puzzle, solution, difficulty };
}
