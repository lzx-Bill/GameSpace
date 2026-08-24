import React, { useState, useEffect } from "react";
import { useTetrisGameStore, stopGameLoop, updateGameLoopSpeed } from "../stores";
import { TetrisCanvas } from "./TetrisCanvas";
import { GameSettings } from "./GameSettings";
import { Difficulty } from "../types";
import { GameContainer, useGameScoreSync } from "../../framework";
import { tetrisManifest } from "../manifest";

export const TetrisGame: React.FC = () => {
  const {
    startGame,
    pauseGame,
    resumeGame,
    movePiece,
    rotatePiece,
    softDrop,
    hardDrop,
    holdPiece,
    resetGame,
    setDifficulty,
    gameOver,
    isPaused,
    isPlaying,
    dropSpeed,
    score,
    level,
    lines,
    totalPieces,
    maxCombo,
    tSpins,
    hardDrops,
    combo
  } = useTetrisGameStore();

  const { syncScore, isSaving, lastSyncResult } = useGameScoreSync(tetrisManifest);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    if (isPlaying && !isPaused && !gameOver) {
      updateGameLoopSpeed(dropSpeed);
    } else {
      stopGameLoop();
    }

    return () => {
      stopGameLoop();
    };
  }, [isPlaying, isPaused, gameOver, dropSpeed]);

  useEffect(() => {
    if (gameOver) {
      stopGameLoop();
      const duration = startTime ? Math.floor((Date.now() - startTime) / 1000) : 0;
      syncScore({
        score,
        duration,
        extraData: { level, lines, totalPieces, maxCombo, tSpins }
      }).catch(console.error);
    }
  }, [gameOver]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!isPlaying || gameOver) return;

      switch (e.key) {
        case "ArrowLeft":
        case "a":
        case "A":
          e.preventDefault();
          movePiece(-1);
          break;
        case "ArrowRight":
        case "d":
        case "D":
          e.preventDefault();
          movePiece(1);
          break;
        case "ArrowDown":
        case "s":
        case "S":
          e.preventDefault();
          softDrop();
          break;
        case "ArrowUp":
        case "w":
        case "W":
          e.preventDefault();
          rotatePiece();
          break;
        case " ":
          e.preventDefault();
          hardDrop();
          break;
        case "Shift":
          e.preventDefault();
          holdPiece();
          break;
        case "p":
        case "P":
          e.preventDefault();
          if (isPaused) {
            resumeGame();
          } else {
            pauseGame();
          }
          break;
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => {
      window.removeEventListener("keydown", handleKeyPress);
    };
  }, [isPlaying, gameOver, isPaused, movePiece, rotatePiece, softDrop, hardDrop, holdPiece, pauseGame, resumeGame]);

  const handleStartGame = () => {
    resetGame();
    startGame();
    setStartTime(Date.now());
  };

  const handleSettingsChange = (diff: Difficulty) => {
    setDifficulty(diff);
  };

  return (
    <GameContainer
      manifest={tetrisManifest}
      score={score}
      highScore={0}
      isGameOver={gameOver}
      isPaused={isPaused}
      onPauseToggle={() => (isPaused ? resumeGame() : pauseGame())}
      onRestart={handleStartGame}
      syncResult={lastSyncResult}
      isSavingScore={isSaving}
      leftElements={
        <>
          <div className="text-[11px] font-black uppercase tracking-wider text-purple-400 mb-2 flex items-center gap-1.5">
            <span>⚙️</span> 难度与下落设定
          </div>
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className="w-full py-2.5 px-3 rounded-2xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-800 dark:text-white transition flex items-center justify-between"
            >
              <span>调整方块难度</span>
              <span className="text-cyan-600 dark:text-cyan-300">配置 →</span>
            </button>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 text-xs text-slate-700 dark:text-white/70 space-y-1.5 mt-3">
            <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1">
              <span>🔄</span> T-Spin 与多行消除
            </div>
            <p className="text-[11px] text-slate-500 dark:text-white/50 leading-relaxed">
              硬降直接加分；四行消除（Tetris）或 T-Spin 旋转卡位可获得超额奖励分与连击加成。
            </p>
          </div>
        </>
      }
      statsElements={
        <>
          <div className="flex justify-between items-center text-xs py-1 border-b border-slate-100 dark:border-white/5">
            <span className="text-slate-600 dark:text-white/60">当前等级:</span>
            <span className="font-bold text-purple-600 dark:text-purple-300 font-mono text-sm">{level} 阶</span>
          </div>
          <div className="flex justify-between items-center text-xs py-1 border-b border-slate-100 dark:border-white/5">
            <span className="text-slate-600 dark:text-white/60">已消除行数:</span>
            <span className="font-bold text-cyan-600 dark:text-cyan-300 font-mono text-sm">{lines} 行</span>
          </div>
          <div className="flex justify-between items-center text-xs py-1 border-b border-slate-100 dark:border-white/5">
            <span className="text-slate-600 dark:text-white/60">连击数 / 最大连击:</span>
            <span className="font-bold text-amber-600 dark:text-yellow-300 font-mono">
              {combo}x <span className="text-slate-400 dark:text-white/40 font-normal">/ {maxCombo}x</span>
            </span>
          </div>
          <div className="flex justify-between items-center text-xs py-1">
            <span className="text-slate-600 dark:text-white/60">T-Spin / 硬降:</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono">
              {tSpins} 次 / {hardDrops} 次
            </span>
          </div>
        </>
      }
    >
      <div className="flex flex-col items-center select-none max-w-md w-full">
        {/* 俄罗斯方块画布 */}
        <div className="relative p-3 rounded-3xl bg-slate-900/90 border-2 border-purple-500/40 shadow-[0_0_80px_rgba(168,85,247,0.3)] backdrop-blur-xl">
          <TetrisCanvas boardWidth={10} boardHeight={20} />
        </div>

        {/* 启动与控制按钮 */}
        <div className="flex gap-3 mt-4 w-full max-w-xs">
          {!isPlaying ? (
            <button
              type="button"
              onClick={handleStartGame}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-400 via-teal-400 to-purple-500 font-black text-slate-950 shadow-xl shadow-cyan-500/30 hover:scale-105 transition"
            >
              开始游戏
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setShowSettings(true)}
                className="flex-1 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-700/80 border border-slate-300 dark:border-white/10 text-xs font-bold text-slate-900 dark:text-white transition"
              >
                设置
              </button>
              <button
                type="button"
                onClick={handleStartGame}
                className="flex-1 py-2.5 rounded-2xl bg-red-600/80 hover:bg-red-500/80 border border-red-500/40 text-xs font-bold text-white transition"
              >
                重开
              </button>
            </>
          )}
        </div>

        {/* 移动端/触控端专属虚拟按键组 */}
        <div className="mt-3 grid grid-cols-5 gap-1.5 w-full max-w-xs sm:hidden">
          <button
            type="button"
            onClick={() => movePiece(-1)}
            className="py-3 rounded-2xl bg-slate-200 dark:bg-slate-800/90 active:bg-cyan-500 active:text-slate-950 text-slate-900 dark:text-white font-black text-sm border border-slate-300 dark:border-white/10 shadow flex flex-col items-center justify-center"
          >
            <span>◀</span>
            <span className="text-[9px] opacity-60">左移</span>
          </button>
          <button
            type="button"
            onClick={() => rotatePiece()}
            className="py-3 rounded-2xl bg-slate-200 dark:bg-slate-800/90 active:bg-cyan-500 active:text-slate-950 text-slate-900 dark:text-white font-black text-sm border border-slate-300 dark:border-white/10 shadow flex flex-col items-center justify-center"
          >
            <span>🔄</span>
            <span className="text-[9px] opacity-60">旋转</span>
          </button>
          <button
            type="button"
            onClick={() => movePiece(1)}
            className="py-3 rounded-2xl bg-slate-200 dark:bg-slate-800/90 active:bg-cyan-500 active:text-slate-950 text-slate-900 dark:text-white font-black text-sm border border-slate-300 dark:border-white/10 shadow flex flex-col items-center justify-center"
          >
            <span>▶</span>
            <span className="text-[9px] opacity-60">右移</span>
          </button>
          <button
            type="button"
            onClick={() => softDrop()}
            className="py-3 rounded-2xl bg-slate-200 dark:bg-slate-800/90 active:bg-cyan-500 active:text-slate-950 text-slate-900 dark:text-white font-black text-sm border border-slate-300 dark:border-white/10 shadow flex flex-col items-center justify-center"
          >
            <span>▼</span>
            <span className="text-[9px] opacity-60">下落</span>
          </button>
          <button
            type="button"
            onClick={() => hardDrop()}
            className="py-3 rounded-2xl bg-gradient-to-b from-purple-600 to-pink-600 active:from-purple-500 active:to-pink-500 text-white font-black text-sm border border-white/15 shadow flex flex-col items-center justify-center"
          >
            <span>⚡</span>
            <span className="text-[9px] opacity-80">硬降</span>
          </button>
        </div>

        <p className="mt-3 text-xs text-slate-600 dark:text-white/60 hidden sm:block">
          💡 <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/15 text-cyan-600 dark:text-cyan-300 font-mono font-bold">↑ / W</kbd> 旋转 · <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/15 text-cyan-600 dark:text-cyan-300 font-mono font-bold">空格</kbd> 硬降 · <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/15 text-cyan-600 dark:text-cyan-300 font-mono font-bold">Shift</kbd> 暂存
        </p>

        <GameSettings
          isOpen={showSettings}
          onClose={() => setShowSettings(false)}
          onSettingsChange={handleSettingsChange}
        />
      </div>
    </GameContainer>
  );
};
