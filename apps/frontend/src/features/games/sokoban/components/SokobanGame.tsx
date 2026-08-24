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

  // 初始加载当前关卡
  useEffect(() => {
    loadLevel(currentLevelIndex);
  }, []);

  // 关卡通关时持久化战绩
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

  // 键盘操作监听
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

  // 渲染角色朝向图标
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
      statsElements={
        <>
          <div className="flex justify-between items-center text-xs">
            <span className="text-white/60">当前关卡:</span>
            <span className="font-bold text-cyan-300">
              第 {currentLevelIndex + 1} 关 · {currentLevelData.title}
            </span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-white/60">移动步数 / 推箱数:</span>
            <span className="font-bold text-yellow-300">
              {moves} 步 <span className="text-white/40 font-normal">/ {pushes} 推</span>
            </span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-white/60">3星目标步数:</span>
            <span className="font-bold text-amber-400">
              ≤ {currentLevelData.minMoves3Stars} 步
            </span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-white/60">已就位箱子:</span>
            <span className="font-bold text-emerald-400">
              {boxes.filter((b) => staticGrid[b.r]?.[b.c] === "TARGET").length} / {boxes.length} 个
            </span>
          </div>
        </>
      }
    >
      <div className="flex flex-col items-center select-none max-w-lg w-full">
        {/* 关卡选择列表横向滚动栏 */}
        <div className="flex items-center gap-1.5 mb-3 bg-slate-900/80 p-1.5 rounded-2xl border border-white/10 backdrop-blur-md overflow-x-auto max-w-[420px] w-full">
          {SOKOBAN_LEVELS.map((lvl, idx) => {
            const isUnlocked = idx <= unlockedLevel;
            const isCurrent = idx === currentLevelIndex;
            const stars = levelStars[idx] || 0;

            return (
              <button
                key={lvl.id}
                disabled={!isUnlocked}
                onClick={() => loadLevel(idx)}
                className={`
                  flex-shrink-0 px-3 py-1 text-xs font-bold rounded-xl transition flex flex-col items-center
                  ${
                    isCurrent
                      ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 shadow-md shadow-cyan-500/20"
                      : isUnlocked
                      ? "text-white/70 hover:text-white hover:bg-white/5"
                      : "text-white/20 cursor-not-allowed"
                  }
                `}
              >
                <span>关卡 {lvl.id}</span>
                <span className="text-[9px] text-amber-300">
                  {stars > 0 ? "★".repeat(stars) : isUnlocked ? "·" : "🔒"}
                </span>
              </button>
            );
          })}
        </div>

        {/* 核心棋盘网格 */}
        <div className="relative p-3 rounded-3xl bg-slate-900/90 border-2 border-cyan-500/30 shadow-[0_0_60px_rgba(6,182,212,0.2)] backdrop-blur-xl">
          <div
            className="grid gap-1 bg-slate-950/80 p-2 rounded-2xl border border-slate-800"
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
                      w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center relative transition-all duration-100
                      ${
                        isWall
                          ? "bg-slate-800 border-2 border-slate-700 shadow-inner"
                          : "bg-slate-900/50 border border-white/5"
                      }
                    `}
                  >
                    {/* 目标点底纹 */}
                    {isTarget && (
                      <div className="absolute w-4 h-4 rounded-full bg-amber-400/20 border-2 border-amber-400 flex items-center justify-center animate-pulse">
                        <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                      </div>
                    )}

                    {/* 箱子 */}
                    {hasBox && (
                      <div
                        className={`
                          absolute inset-1 rounded-lg border-2 flex items-center justify-center font-bold text-xs sm:text-sm shadow-md transition-all
                          ${
                            isBoxOnTarget
                              ? "bg-gradient-to-br from-emerald-500 to-green-600 border-emerald-300 text-white shadow-[0_0_15px_rgba(16,185,129,0.6)] animate-pulse"
                              : "bg-gradient-to-br from-amber-600 to-yellow-700 border-amber-400 text-amber-100"
                          }
                        `}
                      >
                        {isBoxOnTarget ? "✓" : "📦"}
                      </div>
                    )}

                    {/* 玩家 */}
                    {isPlayer && (
                      <div className="absolute inset-1 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-500 border border-cyan-300 flex items-center justify-center text-xs font-black shadow-[0_0_15px_rgba(6,182,212,0.8)] z-10 text-slate-950">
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
              <div className="text-5xl mb-2 animate-bounce">🎉</div>
              <h3 className="text-2xl font-black text-white mb-1">关卡通关！</h3>
              <p className="text-xs text-white/60 mb-4">
                第 {currentLevelIndex + 1} 关 · {currentLevelData.title}
              </p>

              <div className="flex gap-2 text-2xl text-amber-300 mb-4">
                <span>★</span>
                <span>
                  {moves <= currentLevelData.minMoves2Stars ? "★" : "☆"}
                </span>
                <span>
                  {moves <= currentLevelData.minMoves3Stars ? "★" : "☆"}
                </span>
              </div>

              <div className="rounded-xl bg-white/5 border border-white/10 px-4 py-2 text-xs text-white/80 mb-6">
                共耗费 <span className="font-bold text-cyan-300">{moves}</span> 步，推箱{" "}
                <span className="font-bold text-yellow-300">{pushes}</span> 次
              </div>

              <div className="flex gap-3">
                <button
                  onClick={resetLevel}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition"
                >
                  重玩本关
                </button>
                {currentLevelIndex < SOKOBAN_LEVELS.length - 1 && (
                  <button
                    onClick={nextLevel}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 text-xs font-black shadow-lg hover:scale-105 transition"
                  >
                    下一关 →
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* 快捷操作控制栏 (撤销, 重置, 下一关) */}
        <div className="flex gap-3 mt-4 w-full max-w-[340px]">
          <button
            onClick={undo}
            className="flex-1 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-white/10 text-white font-bold text-xs flex items-center justify-center gap-1 active:scale-95 transition"
          >
            <span>↩️</span> 撤销 (Z)
          </button>
          <button
            onClick={resetLevel}
            className="flex-1 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-white/10 text-white font-bold text-xs flex items-center justify-center gap-1 active:scale-95 transition"
          >
            <span>🔄</span> 重置 (R)
          </button>
          <button
            onClick={nextLevel}
            disabled={currentLevelIndex >= unlockedLevel}
            className="flex-1 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-white/10 text-white font-bold text-xs flex items-center justify-center gap-1 active:scale-95 transition disabled:opacity-40"
          >
            <span>⏭️</span> 下一关
          </button>
        </div>

        {/* 虚拟方向键 (用于触控端操作) */}
        <div className="mt-4 flex flex-col items-center gap-1.5 sm:hidden">
          <button
            onClick={() => move("UP")}
            className="w-16 h-12 rounded-xl bg-white/10 active:bg-white/20 text-white font-bold flex items-center justify-center border border-white/10"
          >
            ▲
          </button>
          <div className="flex gap-4">
            <button
              onClick={() => move("LEFT")}
              className="w-16 h-12 rounded-xl bg-white/10 active:bg-white/20 text-white font-bold flex items-center justify-center border border-white/10"
            >
              ◀
            </button>
            <button
              onClick={() => move("DOWN")}
              className="w-16 h-12 rounded-xl bg-white/10 active:bg-white/20 text-white font-bold flex items-center justify-center border border-white/10"
            >
              ▼
            </button>
            <button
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
