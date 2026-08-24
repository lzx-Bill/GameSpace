import React, { useEffect } from "react";
import { GameContainer, useGameScoreSync } from "../../framework";
import { sokobanManifest } from "../manifest";
import { useSokobanStore, Direction } from "../stores/useSokobanStore";
import { SOKOBAN_LEVELS } from "../data/levels";

export const SokobanGame: React.FC = () => {
  const {
    currentLevelIndex,
    unlockedLevel,
    levelStars,
    playerPos,
    playerDir,
    boardWidth,
    boardHeight,
    staticGrid,
    boxes,
    moves,
    pushes,
    isLevelCompleted,
    score,
    highScore,
    isGameOver,
    isPaused,
    startTime,
    loadLevel,
    move,
    undo,
    resetLevel,
    nextLevel,
    togglePause
  } = useSokobanStore();

  const { syncScore, isSaving, lastSyncResult } = useGameScoreSync(sokobanManifest);

  useEffect(() => {
    loadLevel(currentLevelIndex);
  }, []);

  useEffect(() => {
    if (isLevelCompleted) {
      const duration = startTime ? Math.floor((Date.now() - startTime) / 1000) : 0;
      syncScore({
        score,
        duration,
        extraData: { level: currentLevelIndex + 1, moves, pushes }
      }).catch(console.error);
    }
  }, [isLevelCompleted]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "p" || e.key === "P" || e.key === "Escape") {
        e.preventDefault();
        togglePause();
        return;
      }

      if (isPaused || isLevelCompleted) return;

      let dir: Direction | null = null;
      switch (e.key) {
        case "ArrowUp":
        case "w":
        case "W":
          dir = "UP";
          break;
        case "ArrowDown":
        case "s":
        case "S":
          dir = "DOWN";
          break;
        case "ArrowLeft":
        case "a":
        case "A":
          dir = "LEFT";
          break;
        case "ArrowRight":
        case "d":
        case "D":
          dir = "RIGHT";
          break;
        case "z":
        case "Z":
        case "u":
        case "U":
          e.preventDefault();
          undo();
          break;
        case "r":
        case "R":
          e.preventDefault();
          resetLevel();
          break;
        case "n":
        case "N":
          e.preventDefault();
          nextLevel();
          break;
      }

      if (dir) {
        e.preventDefault();
        move(dir);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPaused, isLevelCompleted, move, undo, resetLevel, nextLevel, togglePause]);

  const currentLevelData = SOKOBAN_LEVELS[currentLevelIndex];

  const getPlayerIcon = () => {
    switch (playerDir) {
      case "UP":
        return "🤖▲";
      case "DOWN":
        return "🤖▼";
      case "LEFT":
        return "◀🤖";
      case "RIGHT":
        return "🤖▶";
    }
  };

  return (
    <GameContainer
      manifest={sokobanManifest}
      score={score}
      highScore={highScore}
      isGameOver={isGameOver}
      isPaused={isPaused}
      onPauseToggle={togglePause}
      onRestart={resetLevel}
      syncResult={lastSyncResult}
      isSavingScore={isSaving}
      leftElements={
        <>
          <div className="text-[11px] font-black uppercase tracking-wider text-cyan-400 mb-2 flex items-center gap-1.5">
            <span>🗺️</span> 关卡库选择 (10 关)
          </div>
          <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
            {SOKOBAN_LEVELS.map((lvl, idx) => {
              const isUnlocked = idx <= unlockedLevel;
              const isCurrent = idx === currentLevelIndex;
              const stars = levelStars[idx] || 0;

              return (
                <button
                  key={lvl.id}
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => loadLevel(idx)}
                  className={`w-full p-2.5 rounded-2xl border text-left transition flex items-center justify-between ${
                    isCurrent
                      ? "bg-gradient-to-r from-cyan-500/30 to-blue-500/30 border-cyan-400 text-white shadow-md shadow-cyan-500/20"
                      : isUnlocked
                      ? "bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:text-white"
                      : "bg-white/5 border-white/5 opacity-40 cursor-not-allowed"
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold">第 {lvl.id} 关 · {lvl.title}</div>
                    <div className="text-[10px] text-white/50">3星目标: ≤ {lvl.minMoves3Stars} 步</div>
                  </div>
                  <span className="text-xs text-amber-300 font-bold">
                    {stars > 0 ? "★".repeat(stars) : isUnlocked ? "未通关" : "🔒"}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      }
      statsElements={
        <>
          <div className="flex justify-between items-center text-xs py-1 border-b border-white/5">
            <span className="text-white/60">当前关卡:</span>
            <span className="font-bold text-cyan-300 font-mono text-sm">
              第 {currentLevelIndex + 1} 关 · {currentLevelData.title}
            </span>
          </div>
          <div className="flex justify-between items-center text-xs py-1 border-b border-white/5">
            <span className="text-white/60">步数 / 推箱:</span>
            <span className="font-bold text-yellow-300 font-mono text-sm">
              {moves} 步 <span className="text-white/40 font-normal">/ {pushes} 推</span>
            </span>
          </div>
          <div className="flex justify-between items-center text-xs py-1 border-b border-white/5">
            <span className="text-white/60">3星目标步数:</span>
            <span className="font-bold text-amber-400 font-mono">
              ≤ {currentLevelData.minMoves3Stars} 步
            </span>
          </div>
          <div className="flex justify-between items-center text-xs py-1">
            <span className="text-white/60">已就位箱子:</span>
            <span className="font-bold text-emerald-400 font-mono">
              {boxes.filter((b) => staticGrid[b.r]?.[b.c] === "TARGET").length} / {boxes.length} 个
            </span>
          </div>
        </>
      }
    >
      <div className="flex flex-col items-center select-none max-w-2xl w-full">
        {/* 核心棋盘网格 (大号全屏适配) */}
        <div className="relative p-3 sm:p-5 rounded-3xl bg-slate-900/90 border-2 border-cyan-500/30 shadow-[0_0_80px_rgba(6,182,212,0.25)] backdrop-blur-xl">
          <div
            className="grid gap-1.5 bg-slate-950/85 p-3 rounded-2xl border border-slate-800"
            style={{
              gridTemplateColumns: `repeat(${boardWidth}, minmax(0, 1fr))`
            }}
          >
            {staticGrid.map((row, r) =>
              row.map((cellType, c) => {
                const isPlayer = playerPos.r === r && playerPos.c === c;
                const hasBox = boxes.some((b) => b.r === r && b.c === c);
                const isTarget = cellType === "TARGET";
                const isWall = cellType === "WALL";
                const isBoxOnTarget = hasBox && isTarget;

                return (
                  <div
                    key={`${r}-${c}`}
                    className={`
                      w-10 h-10 sm:w-14 sm:h-14 xl:w-16 xl:h-16 rounded-2xl flex items-center justify-center relative transition-all duration-100
                      ${
                        isWall
                          ? "bg-slate-800 border-2 border-slate-700 shadow-inner"
                          : "bg-slate-900/60 border border-white/5"
                      }
                    `}
                  >
                    {/* 目标点底纹 */}
                    {isTarget && (
                      <div className="absolute w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-amber-400/20 border-2 border-amber-400 flex items-center justify-center animate-pulse">
                        <div className="w-2 h-2 rounded-full bg-amber-400" />
                      </div>
                    )}

                    {/* 箱子 */}
                    {hasBox && (
                      <div
                        className={`
                          absolute inset-1 rounded-xl border-2 flex items-center justify-center font-bold text-base sm:text-2xl shadow-lg transition-all
                          ${
                            isBoxOnTarget
                              ? "bg-gradient-to-br from-emerald-500 to-green-600 border-emerald-300 text-white shadow-[0_0_20px_rgba(16,185,129,0.7)] animate-pulse"
                              : "bg-gradient-to-br from-amber-600 to-yellow-700 border-amber-400 text-amber-100"
                          }
                        `}
                      >
                        {isBoxOnTarget ? "✓" : "📦"}
                      </div>
                    )}

                    {/* 玩家 */}
                    {isPlayer && (
                      <div className="absolute inset-1 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-500 border border-cyan-300 flex items-center justify-center text-xs sm:text-base font-black shadow-[0_0_20px_rgba(6,182,212,0.9)] z-10 text-slate-950">
                        {getPlayerIcon()}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* 关卡通关庆祝浮层 */}
          {isLevelCompleted && (
            <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-md rounded-3xl flex flex-col items-center justify-center p-6 text-center z-30 animate-in fade-in">
              <div className="text-6xl mb-2 animate-bounce">🎉</div>
              <h3 className="text-3xl font-black text-white mb-1">关卡通关！</h3>
              <p className="text-sm text-white/60 mb-4">
                第 {currentLevelIndex + 1} 关 · {currentLevelData.title}
              </p>

              <div className="flex gap-2 text-3xl text-amber-300 mb-4">
                <span>★</span>
                <span>
                  {moves <= currentLevelData.minMoves2Stars ? "★" : "☆"}
                </span>
                <span>
                  {moves <= currentLevelData.minMoves3Stars ? "★" : "☆"}
                </span>
              </div>

              <div className="rounded-2xl bg-white/5 border border-white/10 px-6 py-2.5 text-sm text-white/80 mb-6 font-mono">
                共耗费 <span className="font-bold text-cyan-300">{moves}</span> 步，推箱{" "}
                <span className="font-bold text-yellow-300">{pushes}</span> 次
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={resetLevel}
                  className="px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition"
                >
                  重玩本关
                </button>
                {currentLevelIndex < SOKOBAN_LEVELS.length - 1 && (
                  <button
                    type="button"
                    onClick={nextLevel}
                    className="px-8 py-3 rounded-2xl bg-gradient-to-r from-cyan-400 via-teal-400 to-blue-500 text-slate-950 text-xs font-black shadow-xl shadow-cyan-500/30 hover:scale-105 transition"
                  >
                    下一关 (Next) →
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* 快捷操作控制栏 */}
        <div className="flex gap-3 mt-4 w-full max-w-md">
          <button
            type="button"
            onClick={undo}
            className="flex-1 py-3 rounded-2xl bg-slate-800/80 hover:bg-slate-700/80 border border-white/10 text-white font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition shadow-md"
          >
            <span>↩️</span> 撤销 (Z)
          </button>
          <button
            type="button"
            onClick={resetLevel}
            className="flex-1 py-3 rounded-2xl bg-slate-800/80 hover:bg-slate-700/80 border border-white/10 text-white font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition shadow-md"
          >
            <span>🔄</span> 重置 (R)
          </button>
          <button
            type="button"
            onClick={nextLevel}
            disabled={currentLevelIndex >= unlockedLevel}
            className="flex-1 py-3 rounded-2xl bg-slate-800/80 hover:bg-slate-700/80 border border-white/10 text-white font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition disabled:opacity-40 shadow-md"
          >
            <span>⏭️</span> 下一关 (N)
          </button>
        </div>

        {/* 虚拟方向键 (移动端) */}
        <div className="mt-4 flex flex-col items-center gap-2 sm:hidden">
          <button
            type="button"
            onClick={() => move("UP")}
            className="w-16 h-12 rounded-xl bg-white/10 active:bg-white/20 text-white font-bold flex items-center justify-center border border-white/10"
          >
            ▲
          </button>
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => move("LEFT")}
              className="w-16 h-12 rounded-xl bg-white/10 active:bg-white/20 text-white font-bold flex items-center justify-center border border-white/10"
            >
              ◀
            </button>
            <button
              type="button"
              onClick={() => move("DOWN")}
              className="w-16 h-12 rounded-xl bg-white/10 active:bg-white/20 text-white font-bold flex items-center justify-center border border-white/10"
            >
              ▼
            </button>
            <button
              type="button"
              onClick={() => move("RIGHT")}
              className="w-16 h-12 rounded-xl bg-white/10 active:bg-white/20 text-white font-bold flex items-center justify-center border border-white/10"
            >
              ▶
            </button>
          </div>
        </div>
      </div>
    </GameContainer>
  );
};
