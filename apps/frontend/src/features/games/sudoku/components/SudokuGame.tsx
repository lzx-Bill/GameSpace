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

      if (e.key >= "1" && e.key <= "9") {
        e.preventDefault();
        inputNumber(parseInt(e.key, 10));
      }

      if (e.key === "Backspace" || e.key === "Delete") {
        e.preventDefault();
        deleteCell();
      }

      if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        toggleNoteMode();
      }

      if (e.key === "h" || e.key === "H") {
        e.preventDefault();
        useHint();
      }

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

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60)
      .toString()
      .padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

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
      leftElements={
        <>
          <div className="text-[11px] font-black uppercase tracking-wider text-cyan-400 mb-2 flex items-center gap-1.5">
            <span>🧩</span> 难度题库切换
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(["EASY", "MEDIUM", "HARD", "EXPERT"] as SudokuDifficulty[]).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => startNewGame(d)}
                className={`py-2 px-3 text-xs font-bold rounded-2xl border transition ${
                  difficulty === d
                    ? "bg-gradient-to-r from-cyan-500 to-blue-600 border-cyan-400 text-white shadow-md"
                    : "bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-700 dark:text-white/70 hover:bg-slate-200 dark:hover:bg-white/10"
                }`}
              >
                {d === "EASY" && "简单 (Easy)"}
                {d === "MEDIUM" && "中等 (Medium)"}
                {d === "HARD" && "困难 (Hard)"}
                {d === "EXPERT" && "大师 (Expert)"}
              </button>
            ))}
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 text-xs text-slate-700 dark:text-white/70 space-y-1.5 mt-3">
            <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1">
              <span>✏️</span> 候选数笔记模式
            </div>
            <p className="text-[11px] text-slate-500 dark:text-white/50 leading-relaxed">
              按 <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/10 text-cyan-600 dark:text-cyan-300 font-mono">N</kbd> 键随时切换草稿。填入候选数后，一旦正式确立正确数字，全盘关联候选数将自动级联清除。
            </p>
          </div>
        </>
      }
      statsElements={
        <>
          <div className="flex justify-between items-center text-xs py-1 border-b border-slate-100 dark:border-white/5">
            <span className="text-slate-600 dark:text-white/60">游戏用时:</span>
            <span className="font-mono font-bold text-cyan-600 dark:text-cyan-300 text-sm">
              ⏱️ {formatTime(elapsedSeconds)}
            </span>
          </div>
          <div className="flex justify-between items-center text-xs py-1 border-b border-slate-100 dark:border-white/5">
            <span className="text-slate-600 dark:text-white/60">当前难度:</span>
            <span className="font-bold text-purple-600 dark:text-purple-300">
              {difficulty === "EASY" && "简单"}
              {difficulty === "MEDIUM" && "中等"}
              {difficulty === "HARD" && "困难"}
              {difficulty === "EXPERT" && "大师"}
            </span>
          </div>
          <div className="flex justify-between items-center text-xs py-1 border-b border-slate-100 dark:border-white/5">
            <span className="text-slate-600 dark:text-white/60">错误次数:</span>
            <span className="font-bold text-rose-600 dark:text-red-400 font-mono">
              {mistakes} / {maxMistakes} 次
            </span>
          </div>
          <div className="flex justify-between items-center text-xs py-1">
            <span className="text-slate-600 dark:text-white/60">剩余提示:</span>
            <span className="font-bold text-amber-600 dark:text-amber-300 font-mono">
              💡 {hintsRemaining} 次
            </span>
          </div>
        </>
      }
    >
      <div className="flex flex-col items-center select-none max-w-xl w-full">
        {/* 9x9 数独棋盘 (大号多端全屏自适应) */}
        <div className="relative p-2 sm:p-4 rounded-3xl bg-white dark:bg-slate-900/90 border-2 border-cyan-500/40 shadow-xl dark:shadow-[0_0_70px_rgba(6,182,212,0.25)] backdrop-blur-xl w-full max-w-[340px] sm:max-w-[440px] xl:max-w-[470px]">
          <div className="grid grid-cols-9 gap-0.5 bg-slate-200 dark:bg-slate-800/80 p-1 sm:p-1.5 rounded-2xl border border-slate-300 dark:border-slate-700 w-full aspect-square">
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

                const isBorderRight = (c + 1) % 3 === 0 && c < 8;
                const isBorderBottom = (r + 1) % 3 === 0 && r < 8;

                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => selectCell(r, c)}
                    className={`
                      relative aspect-square w-full h-full flex items-center justify-center transition-all duration-100 font-bold
                      ${isBorderRight ? "border-r-2 border-r-cyan-500/60" : "border-r border-r-slate-200 dark:border-r-slate-800"}
                      ${isBorderBottom ? "border-b-2 border-b-cyan-500/60" : "border-b border-b-slate-200 dark:border-b-slate-800"}
                      ${isSelected ? "!bg-cyan-500 text-white font-black scale-105 z-20 rounded-xl shadow-xl shadow-cyan-400/50 ring-2 ring-cyan-300" : ""}
                      ${!isSelected && isMatchingNum ? "bg-cyan-100 dark:bg-cyan-500/30 text-cyan-800 dark:text-cyan-200 ring-1 ring-cyan-400/50" : ""}
                      ${!isSelected && !isMatchingNum && isSamePeer ? "bg-cyan-50/70 dark:bg-slate-800/90 text-slate-900 dark:text-white" : ""}
                      ${!isSelected && !isMatchingNum && !isSamePeer ? "bg-white dark:bg-slate-900/60 hover:bg-slate-50 dark:hover:bg-slate-800/80" : ""}
                      ${isError ? "!bg-red-500/30 !text-red-600 dark:!text-red-400 ring-2 ring-red-500" : ""}
                      ${isGiven ? "text-cyan-700 dark:text-cyan-300 font-extrabold" : "text-slate-900 dark:text-white font-medium"}
                    `}
                  >
                    {val > 0 ? (
                      <span className="text-base sm:text-3xl xl:text-4xl font-mono">{val}</span>
                    ) : (
                      <div className="grid grid-cols-3 grid-rows-3 w-full h-full p-0.5 pointer-events-none">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                          <div
                            key={n}
                            className={`flex items-center justify-center text-[8px] sm:text-[11px] leading-none ${
                              notes[r][c].includes(n)
                                ? "text-cyan-600 dark:text-cyan-400 font-bold"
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
        <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5 w-full max-w-[340px] sm:max-w-[440px] xl:max-w-[470px] mt-2.5 sm:mt-3">
          <button
            type="button"
            onClick={undo}
            className="flex items-center justify-center gap-1 py-2 sm:py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700/80 border border-slate-300 dark:border-white/10 active:scale-95 transition"
          >
            <span>↩️</span>
            <span className="text-xs text-slate-800 dark:text-white/80 font-bold">撤销</span>
          </button>
          <button
            type="button"
            onClick={deleteCell}
            className="flex items-center justify-center gap-1 py-2 sm:py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700/80 border border-slate-300 dark:border-white/10 active:scale-95 transition"
          >
            <span>⌫</span>
            <span className="text-xs text-slate-800 dark:text-white/80 font-bold">清除</span>
          </button>
          <button
            type="button"
            onClick={toggleNoteMode}
            className={`flex items-center justify-center gap-1 py-2 sm:py-2.5 rounded-2xl border active:scale-95 transition ${
              isNoteMode
                ? "bg-purple-500/20 border-purple-500 text-purple-700 dark:text-purple-200 shadow-md"
                : "bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700/80 border-slate-300 dark:border-white/10 text-slate-800 dark:text-white/80"
            }`}
          >
            <span>✏️</span>
            <span className="text-xs font-bold">
              {isNoteMode ? "草稿:开" : "草稿:关"}
            </span>
          </button>
          <button
            type="button"
            onClick={useHint}
            disabled={hintsRemaining <= 0}
            className="flex items-center justify-center gap-1 py-2 sm:py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700/80 border border-slate-300 dark:border-white/10 text-slate-800 dark:text-white/80 active:scale-95 transition disabled:opacity-40"
          >
            <span>💡</span>
            <span className="text-xs font-bold">提示({hintsRemaining})</span>
          </button>
        </div>

        {/* 底部 1-9 数字键盘 */}
        <div className="grid grid-cols-9 gap-1 sm:gap-1.5 w-full max-w-[340px] sm:max-w-[440px] xl:max-w-[470px] mt-2 sm:mt-2.5">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => inputNumber(num)}
              className="py-2.5 sm:py-3 rounded-2xl bg-slate-100 dark:bg-gradient-to-b dark:from-slate-800 dark:to-slate-900 hover:bg-slate-200 dark:hover:from-slate-700 dark:hover:to-slate-800 text-cyan-700 dark:text-cyan-300 font-black text-lg sm:text-2xl border border-slate-300 dark:border-white/10 shadow active:scale-90 transition font-mono"
            >
              {num}
            </button>
          ))}
        </div>
      </div>
    </GameContainer>
  );
};
