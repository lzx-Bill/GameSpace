import React, { useEffect } from "react";
import { GameContainer, useGameScoreSync } from "../../framework";
import { sudokuManifest } from "../manifest";
import { useSudokuStore } from "../stores/useSudokuStore";
import { SudokuDifficulty } from "../utils/sudokuGenerator";

export const SudokuGame: React.FC = () => {
  const {
    difficulty,
    puzzle,
    solution,
    board,
    notes,
    selectedCell,
    isNoteMode,
    mistakes,
    maxMistakes,
    hintsRemaining,
    score,
    highScore,
    isGameOver,
    isCompleted,
    isPaused,
    elapsedSeconds,
    startNewGame,
    selectCell,
    inputNumber,
    deleteCell,
    toggleNoteMode,
    useHint,
    undo,
    togglePause,
    tickTimer
  } = useSudokuStore();

  const { syncScore, isSaving, lastSyncResult } = useGameScoreSync(sudokuManifest);

  // 初始化首次开局
  useEffect(() => {
    if (board.every((row) => row.every((c) => c === 0))) {
      startNewGame("MEDIUM");
    }
  }, []);

  // 计时器
  useEffect(() => {
    const timer = setInterval(() => {
      tickTimer();
    }, 1000);
    return () => clearInterval(timer);
  }, [tickTimer]);

  // 通关或失败时自动持久化成绩
  useEffect(() => {
    if (isCompleted || isGameOver) {
      syncScore({
        score: isCompleted ? score : 0,
        duration: elapsedSeconds,
        extraData: { difficulty, mistakes, isCompleted }
      }).catch(console.error);
    }
  }, [isCompleted, isGameOver]);

  // 键盘事件监听
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isGameOver || isCompleted) return;

      if (e.key === "p" || e.key === "P" || e.key === "Escape") {
        e.preventDefault();
        togglePause();
        return;
      }

      if (isPaused) return;

      // 方向键移动选框
      if (selectedCell) {
        const [r, c] = selectedCell;
        if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
          e.preventDefault();
          selectCell(Math.max(0, r - 1), c);
        } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
          e.preventDefault();
          selectCell(Math.min(8, r + 1), c);
        } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
          e.preventDefault();
          selectCell(r, Math.max(0, c - 1));
        } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
          e.preventDefault();
          selectCell(r, Math.min(8, c + 1));
        }
      }

      // 数字输入 1-9
      if (e.key >= "1" && e.key <= "9") {
        e.preventDefault();
        inputNumber(parseInt(e.key, 10));
      }

      // 清除 / 删除
      if (e.key === "Backspace" || e.key === "Delete") {
        e.preventDefault();
        deleteCell();
      }

      // 切换笔记模式
      if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        toggleNoteMode();
      }

      // 提示
      if (e.key === "h" || e.key === "H") {
        e.preventDefault();
        useHint();
      }

      // 撤销
      if ((e.ctrlKey || e.metaKey) && (e.key === "z" || e.key === "Z")) {
        e.preventDefault();
        undo();
      } else if (e.key === "u" || e.key === "U") {
        e.preventDefault();
        undo();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isPaused,
    isGameOver,
    isCompleted,
    selectedCell,
    selectCell,
    inputNumber,
    deleteCell,
    toggleNoteMode,
    useHint,
    undo,
    togglePause
  ]);

  // 格式化时间为 MM:SS
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60)
      .toString()
      .padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  // 选中的数字，用于全盘高亮
  const selectedNum =
    selectedCell && board[selectedCell[0]][selectedCell[1]] > 0
      ? board[selectedCell[0]][selectedCell[1]]
      : null;

  return (
    <GameContainer
      manifest={sudokuManifest}
      score={score}
      highScore={highScore}
      isGameOver={isGameOver || isCompleted}
      isPaused={isPaused}
      onPauseToggle={togglePause}
      onRestart={() => startNewGame(difficulty)}
      syncResult={lastSyncResult}
      isSavingScore={isSaving}
      statsElements={
        <>
          <div className="flex justify-between items-center text-xs">
            <span className="text-white/60">游戏用时:</span>
            <span className="font-mono font-bold text-cyan-300">
              ⏱️ {formatTime(elapsedSeconds)}
            </span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-white/60">当前难度:</span>
            <span className="font-bold text-purple-300">
              {difficulty === "EASY" && "简单"}
              {difficulty === "MEDIUM" && "中等"}
              {difficulty === "HARD" && "困难"}
              {difficulty === "EXPERT" && "大师"}
            </span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-white/60">错误上限:</span>
            <span className="font-bold text-red-400">
              {mistakes} / {maxMistakes} 次
            </span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-white/60">剩余提示:</span>
            <span className="font-bold text-amber-300">
              💡 {hintsRemaining} 次
            </span>
          </div>
        </>
      }
    >
      <div className="flex flex-col items-center select-none max-w-lg w-full">
        {/* 顶部难度切换按钮栏 */}
        <div className="flex items-center gap-2 mb-4 bg-slate-900/80 p-1.5 rounded-2xl border border-white/10 backdrop-blur-md">
          {(["EASY", "MEDIUM", "HARD", "EXPERT"] as SudokuDifficulty[]).map((d) => (
            <button
              key={d}
              onClick={() => startNewGame(d)}
              className={`px-3 py-1 text-xs font-bold rounded-xl transition ${
                difficulty === d
                  ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 shadow-md shadow-cyan-500/20"
                  : "text-white/60 hover:text-white hover:bg-white/5"
              }`}
            >
              {d === "EASY" && "简单"}
              {d === "MEDIUM" && "中等"}
              {d === "HARD" && "困难"}
              {d === "EXPERT" && "大师"}
            </button>
          ))}
        </div>

        {/* 9x9 数独棋盘 */}
        <div className="relative p-2 sm:p-3 rounded-3xl bg-slate-900/90 border-2 border-cyan-500/30 shadow-[0_0_50px_rgba(6,182,212,0.2)] backdrop-blur-xl">
          <div className="grid grid-cols-9 gap-0.5 bg-slate-800/80 p-1 rounded-2xl border border-slate-700 w-[320px] h-[320px] sm:w-[400px] sm:h-[400px]">
            {board.map((row, r) =>
              row.map((val, c) => {
                const isSelected = selectedCell && selectedCell[0] === r && selectedCell[1] === c;
                const isGiven = puzzle[r][c] !== 0;
                const isError = val !== 0 && val !== solution[r][c];
                const isSamePeer =
                  selectedCell &&
                  (selectedCell[0] === r ||
                    selectedCell[1] === c ||
                    (Math.floor(selectedCell[0] / 3) === Math.floor(r / 3) &&
                      Math.floor(selectedCell[1] / 3) === Math.floor(c / 3)));
                const isMatchingNum = selectedNum !== null && val === selectedNum && val > 0;

                // 3x3 宫格边界加粗
                const isBorderRight = (c + 1) % 3 === 0 && c < 8;
                const isBorderBottom = (r + 1) % 3 === 0 && r < 8;

                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => selectCell(r, c)}
                    className={`
                      relative flex items-center justify-center transition-all duration-100 font-bold
                      ${isBorderRight ? "border-r-2 border-r-cyan-500/50" : "border-r border-r-slate-800"}
                      ${isBorderBottom ? "border-b-2 border-b-cyan-500/50" : "border-b border-b-slate-800"}
                      ${isSelected ? "!bg-cyan-500 text-slate-950 font-black scale-105 z-20 rounded-lg shadow-lg shadow-cyan-500/40 ring-2 ring-white" : ""}
                      ${!isSelected && isMatchingNum ? "bg-cyan-500/30 text-cyan-200 ring-1 ring-cyan-400/50" : ""}
                      ${!isSelected && !isMatchingNum && isSamePeer ? "bg-slate-800/90 text-white" : ""}
                      ${!isSelected && !isMatchingNum && !isSamePeer ? "bg-slate-900/60 hover:bg-slate-800/80" : ""}
                      ${isError ? "!bg-red-500/40 !text-red-400 ring-2 ring-red-500" : ""}
                      ${isGiven ? "text-cyan-300 font-extrabold" : "text-white font-medium"}
                    `}
                  >
                    {val > 0 ? (
                      <span className="text-lg sm:text-2xl">{val}</span>
                    ) : (
                      // 笔记候选数 3x3 迷你展示
                      <div className="grid grid-cols-3 grid-rows-3 w-full h-full p-0.5 pointer-events-none">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                          <div
                            key={n}
                            className={`flex items-center justify-center text-[8px] sm:text-[10px] leading-none ${
                              notes[r][c].includes(n)
                                ? "text-cyan-400 font-bold"
                                : "text-transparent"
                            }`}
                          >
                            {notes[r][c].includes(n) ? n : ""}
                          </div>
                        ))}
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* 辅助工具快捷栏 (撤销, 清除, 笔记模式, 提示) */}
        <div className="grid grid-cols-4 gap-3 w-full max-w-[400px] mt-4">
          <button
            onClick={undo}
            className="flex flex-col items-center justify-center py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-white/10 active:scale-95 transition"
          >
            <span className="text-base">↩️</span>
            <span className="text-[11px] text-white/70 font-medium mt-0.5">撤销</span>
          </button>
          <button
            onClick={deleteCell}
            className="flex flex-col items-center justify-center py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-white/10 active:scale-95 transition"
          >
            <span className="text-base">⌫</span>
            <span className="text-[11px] text-white/70 font-medium mt-0.5">清除</span>
          </button>
          <button
            onClick={toggleNoteMode}
            className={`flex flex-col items-center justify-center py-2.5 rounded-xl border active:scale-95 transition ${
              isNoteMode
                ? "bg-purple-600/30 border-purple-500 text-purple-300 shadow-md shadow-purple-500/20"
                : "bg-slate-800/80 hover:bg-slate-700/80 border-white/10 text-white/70"
            }`}
          >
            <span className="text-base">✏️</span>
            <span className="text-[11px] font-medium mt-0.5">
              {isNoteMode ? "笔记:开" : "笔记:关"}
            </span>
          </button>
          <button
            onClick={useHint}
            disabled={hintsRemaining <= 0}
            className="flex flex-col items-center justify-center py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-white/10 active:scale-95 transition disabled:opacity-40"
          >
            <span className="text-base">💡</span>
            <span className="text-[11px] text-white/70 font-medium mt-0.5">
              提示 ({hintsRemaining})
            </span>
          </button>
        </div>

        {/* 底部 1-9 数字键盘 (用于触控与鼠标点击快速填入) */}
        <div className="grid grid-cols-9 gap-1.5 w-full max-w-[400px] mt-4">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button
              key={num}
              onClick={() => inputNumber(num)}
              className="py-3 rounded-xl bg-gradient-to-b from-slate-800 to-slate-900 hover:from-slate-700 hover:to-slate-800 text-cyan-300 font-black text-xl border border-white/10 shadow-lg active:scale-90 transition"
            >
              {num}
            </button>
          ))}
        </div>
      </div>
    </GameContainer>
  );
};
